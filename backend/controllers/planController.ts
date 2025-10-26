import { type Request, type Response, type NextFunction } from 'express';
import planService from '../services/planService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';

export class PlanController {
  /**
   * @route   GET /api/plans
   * @desc    Get all available plans
   * @access  Public
   */
  getAllPlans = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      logger.info('Fetching all plans');

      const plans = planService.getAll();

      res.status(200).json({
        success: true,
        count: plans.length,
        data: plans,
      });
    }
  );

  /**
   * @route   GET /api/plans/:id
   * @desc    Get a specific plan by ID
   * @access  Public
   */
  getPlanById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;

      logger.info(`Fetching plan: ${id}`);

      const plan = planService.getById(id as string);

      res.status(200).json({
        success: true,
        data: plan,
      });
    }
  );

}

export default new PlanController();