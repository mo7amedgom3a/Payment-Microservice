import { Router } from 'express';
import express from 'express';
import paymentController from '../controllers/paymentController.js';

const router = Router();

/**
 * @route   POST /api/payment/create-checkout-session
 * @desc    Create a checkout session
 * @access  Private
 */
router.post(
  '/create-checkout-session',
  paymentController.createCheckoutSession
);

/**
 * @route   GET /api/payment/session/:sessionId
 * @desc    Get session details
 * @access  Private
 */
router.get('/session/:sessionId', paymentController.getSession);

/**
 * @route   POST /api/payment/webhook/stripe
 * @desc    Handle Stripe webhook events
 * @access  Public (with signature verification)
 */
router.post(
  '/webhook/stripe',
  express.raw({ type: 'application/json' }), // Raw body for signature verification
  paymentController.handleStripeWebhook
);

export default router;