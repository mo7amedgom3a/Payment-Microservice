import { Router } from 'express';
import userController from '../controllers/userController.js';
import { body } from 'express-validator';

const router = Router();

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Public
 */
router.post(
  '/',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('name').optional().isString().withMessage('Name must be a string'),
    body('plan').optional().isString().withMessage('Plan must be a string'),
  ],
  userController.createUser
);

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private
 */
router.get('/', userController.getUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', userController.getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private
 */
router.put(
  '/:id',
  [
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('name').optional().isString().withMessage('Name must be a string'),
    body('plan').optional().isString().withMessage('Plan must be a string'),
  ],
  userController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private
 */
router.delete('/:id', userController.deleteUser);

export default router;