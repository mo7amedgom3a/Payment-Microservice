import { type Request, type Response, type NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import stripeService from '../services/stripeService.js';
import subscriptionRepository from '../repositories/subscriptionRepository.js';
import paymentRepository from '../repositories/paymentRepository.js';
import userRepository from '../repositories/userRepository.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import config from '../config/index.js';
import Stripe from 'stripe';

export class PaymentController {
  /**
   * @route   POST /api/payment/create-checkout-session
   * @desc    Create a Stripe checkout session
   * @access  Private
   */
  createCheckoutSession = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      // Validate request
      await body('planId')
        .notEmpty()
        .withMessage('Plan ID is required')
        .run(req);
      await body('userId')
        .notEmpty()
        .withMessage('User ID is required')
        .run(req);
      await body('provider')
        .equals('stripe')
        .withMessage('Provider must be stripe')
        .run(req);

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { planId, userId, provider } = req.body;

      // Verify user exists
      const user = await userRepository.findById(userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Check if user already has an active subscription
      const activeSubscription = await subscriptionRepository.findActiveByUserId(userId);
      if (activeSubscription) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'User already has an active subscription',
            currentPlan: activeSubscription.planId,
          },
        });
      }

      // Create success and cancel URLs
      const successUrl = `${config.frontend.url}/payment/success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${config.frontend.url}/payment/canceled`;

      // Create checkout session
      const session = await stripeService.createCheckoutSession({
        userId,
        planId,
        successUrl,
        cancelUrl,
        customerEmail: user.email,
      });

      logger.info(`Checkout session created for user ${userId}: ${session.id}`);

      res.status(200).json({
        success: true,
        data: {
          sessionId: session.id,
          url: session.url,
          provider: 'stripe',
        },
      });
    }
  );

  /**
   * @route   GET /api/payment/session/:sessionId
   * @desc    Get checkout session details
   * @access  Private
   */
  getSession = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { sessionId } = req.params;

      const session = await stripeService.retrieveSession(sessionId as string);

      res.status(200).json({
        success: true,
        data: {
          id: session.id,
          status: session.status,
          paymentStatus: session.payment_status,
          metadata: session.metadata,
        },
      });
    }
  );

  /**
   * @route   POST /api/payment/webhook/stripe
   * @desc    Handle Stripe webhook events
   * @access  Public (with signature verification)
   */
  handleStripeWebhook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const signature = req.headers['stripe-signature'] as string;

      if (!signature) {
        throw new AppError('Missing stripe-signature header', 400);
      }

      let event: Stripe.Event;

      try {
        // Verify webhook signature
        event = stripeService.verifyWebhookSignature(req.body, signature);
      } catch (error) {
        logger.error('Webhook signature verification failed:', error);
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid signature' },
        });
      }

      logger.info(`Processing webhook event: ${event.type}`);

      try {
        // Handle different event types
        switch (event.type) {
          case 'checkout.session.completed':
            await this.handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
            break;

          case 'payment_intent.succeeded':
            await this.handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
            break;

          case 'payment_intent.payment_failed':
            await this.handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
            break;

          case 'customer.subscription.updated':
            await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
            break;

          case 'customer.subscription.deleted':
            await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
            break;

          case 'invoice.payment_succeeded':
            await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
            break;

          case 'invoice.payment_failed':
            await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
            break;

          default:
            logger.info(`Unhandled event type: ${event.type}`);
        }

        // Return 200 to acknowledge receipt
        res.status(200).json({ received: true });
      } catch (error) {
        logger.error('Error processing webhook:', error);
        // Still return 200 to prevent Stripe from retrying
        res.status(200).json({ received: true, error: 'Processing failed' });
      }
    }
  );

  /**
   * Handle checkout.session.completed event
   */
  private async handleCheckoutSessionCompleted(
    session: Stripe.Checkout.Session
  ): Promise<void> {
    const { userId, planId } = session.metadata || {};

    if (!userId || !planId) {
      logger.error('Missing metadata in checkout session');
      return;
    }

    logger.info(`Checkout completed for user ${userId}, plan ${planId}`);

    try {
      // Create subscription record
      const subscription = await subscriptionRepository.create({
        userId,
        provider: 'stripe',
        planId,
        status: 'active',
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now as default
      });

      // Create payment record
      await paymentRepository.create({
        subscriptionId: subscription.id,
        amount: session.amount_total || 0,
        currency: session.currency || 'usd',
        provider: 'stripe',
        status: 'succeeded',
        transactionId: session.id,
      });

      // Update user's plan
      await userRepository.update(userId, { plan: planId });

      logger.info(`Subscription activated for user ${userId}`);
    } catch (error) {
      logger.error('Error handling checkout completion:', error);
      throw error;
    }
  }

  /**
   * Handle payment_intent.succeeded event
   */
  private async handlePaymentIntentSucceeded(
    paymentIntent: Stripe.PaymentIntent
  ): Promise<void> {
    logger.info(`Payment succeeded: ${paymentIntent.id}`);

    // Find payment by transaction ID and update status
    const payment = await paymentRepository.findByTransactionId(paymentIntent.id);
    if (payment) {
      await paymentRepository.updateStatus(payment.id, 'succeeded');
    }
  }

  /**
   * Handle payment_intent.payment_failed event
   */
  private async handlePaymentIntentFailed(
    paymentIntent: Stripe.PaymentIntent
  ): Promise<void> {
    logger.warn(`Payment failed: ${paymentIntent.id}`);

    // Find payment by transaction ID and update status
    const payment = await paymentRepository.findByTransactionId(paymentIntent.id);
    if (payment) {
      await paymentRepository.updateStatus(payment.id, 'failed');
    }
  }

  /**
   * Handle customer.subscription.updated event
   */
  private async handleSubscriptionUpdated(
    stripeSubscription: Stripe.Subscription
  ): Promise<void> {
    const { userId } = stripeSubscription.metadata || {};

    if (!userId) {
      logger.error('Missing userId in subscription metadata');
      return;
    }

    logger.info(`Subscription updated for user ${userId}`);

    // Find active subscription
    const subscription = await subscriptionRepository.findActiveByUserId(userId);
    if (!subscription) {
      logger.error('Subscription not found in database');
      return;
    }

    // Update subscription status based on Stripe status
    let status = 'active';
    if (stripeSubscription.status === 'canceled') {
      status = 'canceled';
    } else if (stripeSubscription.status === 'past_due') {
      status = 'expired';
    }

    await subscriptionRepository.updateStatus(subscription.id, status);
  }

  /**
   * Handle customer.subscription.deleted event
   */
  private async handleSubscriptionDeleted(
    stripeSubscription: Stripe.Subscription
  ): Promise<void> {
    const { userId } = stripeSubscription.metadata || {};

    if (!userId) {
      logger.error('Missing userId in subscription metadata');
      return;
    }

    logger.info(`Subscription deleted for user ${userId}`);

    // Find active subscription
    const subscription = await subscriptionRepository.findActiveByUserId(userId);
    if (subscription) {
      await subscriptionRepository.updateStatus(subscription.id, 'canceled');
      await userRepository.update(userId, { plan: 'free' });
    }
  }

  /**
   * Handle invoice.payment_succeeded event
   */
  private async handleInvoicePaymentSucceeded(
    invoice: Stripe.Invoice
  ): Promise<void> {
    logger.info(`Invoice payment succeeded: ${invoice.id}`);

    const subscriptionId = invoice.lines.data[0]?.subscription;
    if (!subscriptionId) return;

      const stripeSubscription = await stripeService.retrieveSubscription(
      subscriptionId.toString()
    );    const { userId } = stripeSubscription.metadata || {};
    if (!userId) return;

    // Find subscription
    const subscription = await subscriptionRepository.findActiveByUserId(userId);
    if (!subscription) return;

    // Create payment record
    await paymentRepository.create({
      subscriptionId: subscription.id,
      amount: invoice.amount_paid,
      currency: invoice.currency,
      provider: 'stripe',
      status: 'succeeded',
      transactionId: invoice.id,
    });
  }

  /**
   * Handle invoice.payment_failed event
   */
  private async handleInvoicePaymentFailed(
    invoice: Stripe.Invoice
  ): Promise<void> {
    logger.warn(`Invoice payment failed: ${invoice.id}`);

    const subscriptionId = invoice.lines.data[0]?.subscription;
    if (!subscriptionId) return;

    const stripeSubscription = await stripeService.retrieveSubscription(
      subscriptionId.toString()
    );

    const { userId } = stripeSubscription.metadata || {};
    if (!userId) return;

    // Find subscription
    const subscription = await subscriptionRepository.findActiveByUserId(userId);
    if (!subscription) return;

    // Create failed payment record
    await paymentRepository.create({
      subscriptionId: subscription.id,
      amount: invoice.amount_due,
      currency: invoice.currency,
      provider: 'stripe',
      status: 'failed',
      transactionId: invoice.id,
    });
  }
}

export default new PaymentController();