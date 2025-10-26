import { Router } from 'express';
import planController from '../controllers/planController.js';

const router = Router();

/**
 * @route   GET /api/plans
 * @desc    Get all available plans
 * @access  Public
 */
router.get('/', planController.getAllPlans);



/**
 * @route   GET /api/plans/:id
 * @desc    Get a specific plan by ID
 * @access  Public
 */
router.get('/:id', planController.getPlanById);

export default router;
