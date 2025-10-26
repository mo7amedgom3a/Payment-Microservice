import { AppError } from '../middlewares/errorHandler.js';
import userRepository from '../repositories/userRepository.js';
import type { CreateUserDTO, UpdateUserDTO, User } from '../models/index.js';

class UserService {
  /**
   * Create a new user
   */
  async createUser(data: CreateUserDTO): Promise<User> {
    // Check if user with this email already exists
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    // Set default plan if not provided
    const userData = {
      ...data,
      plan: data.plan || 'free'
    };

    return userRepository.create(userData);
  }

  /**
   * Get all users
   */
  async getUsers(): Promise<User[]> {
    return userRepository.findAll();
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User | null> {
    return userRepository.findById(id);
  }

  /**
   * Update user
   */
  async updateUser(id: string, data: UpdateUserDTO): Promise<User | null> {
    // Check if user exists
    const user = await userRepository.findById(id);
    if (!user) {
      return null;
    }

    // If email is being updated, check if new email is already taken
    if (data.email && data.email !== user.email) {
      const existingUser = await userRepository.findByEmail(data.email);
      if (existingUser) {
        throw new AppError('Email already in use', 400);
      }
    }

    return userRepository.update(id, data);
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<User | null> {
    // Check if user exists
    const user = await userRepository.findById(id);
    if (!user) {
      return null;
    }

    return userRepository.delete(id);
  }
}

export default new UserService();