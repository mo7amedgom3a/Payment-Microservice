import { type Request, type Response, type NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import userService from '../services/userService.js';
import { logger } from '../utils/logger.js';

class UserController {
  /**
   * @desc    Create a new user
   * @access  Public
   */
  createUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { email, name, plan } = req.body;
      const user = await userService.createUser({ email, name, plan });

      logger.info(`User created: ${user.id}`);

      res.status(201).json({
        success: true,
        data: user,
      });
    }
  );

  /**
   * @desc    Get all users
   * @access  Private
   */
  getUsers = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const users = await userService.getUsers();

      res.status(200).json({
        success: true,
        data: users,
      });
    }
  );

  /**
   * @desc    Get user by ID
   * @access  Private
   */
  getUserById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      if (!id) {
        throw new AppError('User ID is required', 400);
      }
      const user = await userService.getUserById(id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    }
  );

  /**
   * @desc    Update user
   * @access  Private
   */
  updateUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { id } = req.params;
      if (!id) {
        throw new AppError('User ID is required', 400);
      }
      const { email, name, plan } = req.body;
      
      const user = await userService.updateUser(id, { email, name, plan });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      logger.info(`User updated: ${id}`);

      res.status(200).json({
        success: true,
        data: user,
      });
    }
  );

  /**
   * @desc    Delete user
   * @access  Private
   */
  deleteUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      if (!id) {
        throw new AppError('User ID is required', 400);
      }
      const user = await userService.deleteUser(id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      logger.info(`User deleted: ${id}`);

      res.status(200).json({
        success: true,
        data: user,
      });
    }
  );
}

export default new UserController();