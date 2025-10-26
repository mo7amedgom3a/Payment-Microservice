import Stripe from 'stripe';
import config from '../config/index.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPlanById } from '../data/plans.js';

export class StripeService {
  private stripe: Stripe;

  constructor() {
    if (!config.stripe.apiKey) {
      throw new Error('Stripe API key is not configured');
    }

    this.stripe = new Stripe(config.stripe.apiKey, {
      apiVersion: '2025-09-30.clover',
      typescript: true,
    });

    logger.info('✅ Stripe service initialized');
  }

  /**
   * Create a checkout session for subscription payment
   */
  async createCheckoutSession(params: {
    userId: string;
    planId: string;
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
  }): Promise<Stripe.Checkout.Session> {
    try {
      const { userId, planId, successUrl, cancelUrl, customerEmail } = params;

      // Get plan details
      const plan = getPlanById(planId);
      if (!plan) {
        throw new AppError(`Invalid plan ID: ${planId}`, 400);
      }

      // Don't create checkout for free plan
      if (plan.price === 0) {
        throw new AppError('Free plan does not require checkout', 400);
      }

      // Validate URLs
      if (!successUrl || !cancelUrl) {
        throw new AppError('Success and cancel URLs are required', 400);
      }

      logger.info(`Creating Stripe checkout session for user ${userId}, plan ${planId}`);

      // Create checkout session
      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: plan.currency,
              unit_amount: plan.price * 100, // Convert to cents
              recurring: {
                interval: plan.interval,
              },
              product_data: {
                name: plan.name,
                description: plan.description,
                metadata: {
                  plan_id: planId,
                },
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        ...(customerEmail && { customer_email: customerEmail }),
        client_reference_id: userId,
        metadata: {
          userId,
          planId,
          provider: 'stripe',
        },
        subscription_data: {
          metadata: {
            userId,
            planId,
          },
        },
        allow_promotion_codes: true,
        billing_address_collection: 'auto',
      };

      const session = await this.stripe.checkout.sessions.create(sessionParams);

      logger.info(`Stripe checkout session created: ${session.id}`);

      return session;
    } catch (error) {
      logger.error('Error creating Stripe checkout session:', error);
      
      if (error instanceof Stripe.errors.StripeError) {
        throw new AppError(
          `Stripe error: ${error.message}`,
          error.statusCode || 500
        );
      }
      
      throw error;
    }
  }

  /**
   * Retrieve a checkout session
   */
  async retrieveSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    try {
      logger.info(`Retrieving Stripe session: ${sessionId}`);

      const session = await this.stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['customer', 'subscription'],
      });

      return session;
    } catch (error) {
      logger.error('Error retrieving Stripe session:', error);
      throw new AppError('Failed to retrieve checkout session', 500);
    }
  }

  /**
   * Retrieve a subscription
   */
  async retrieveSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      return await this.stripe.subscriptions.retrieve(subscriptionId);
    } catch (error) {
      logger.error('Error retrieving Stripe subscription:', error);
      throw new AppError('Failed to retrieve subscription', 500);
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      logger.info(`Canceling Stripe subscription: ${subscriptionId}`);

      return await this.stripe.subscriptions.cancel(subscriptionId);
    } catch (error) {
      logger.error('Error canceling Stripe subscription:', error);
      throw new AppError('Failed to cancel subscription', 500);
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(
    payload: string | Buffer,
    signature: string
  ): Stripe.Event {
    try {
      if (!config.stripe.webhookSecret) {
        throw new AppError('Stripe webhook secret is not configured', 500);
      }

      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        config.stripe.webhookSecret
      );

      logger.info(`Webhook verified: ${event.type}`);
      return event;
    } catch (error) {
      logger.error('Webhook signature verification failed:', error);
      throw new AppError('Invalid webhook signature', 400);
    }
  }

  /**
   * Create a customer portal session
   */
  async createCustomerPortalSession(
    customerId: string,
    returnUrl: string
  ): Promise<Stripe.BillingPortal.Session> {
    try {
      logger.info(`Creating customer portal session for: ${customerId}`);

      const session = await this.stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      return session;
    } catch (error) {
      logger.error('Error creating customer portal session:', error);
      throw new AppError('Failed to create customer portal session', 500);
    }
  }

  /**
   * Get Stripe instance (for advanced usage)
   */
  getStripeInstance(): Stripe {
    return this.stripe;
  }
}

export default new StripeService();