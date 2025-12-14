// src/services/authService.ts
import { UserModel } from '../models/User';
import { comparePassword, generateToken, sanitizeUser } from '../utils/helpers';
import { createError } from '../middleware/errorHandler';
import { AuthResponse, JWTPayload } from '../types';

export class AuthService {
  /**
   * Register a new user
   */
  static async register(email: string, password: string): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      throw createError('Email already registered', 400);
    }

    // Create new user
    const user = await UserModel.create(email, password);

    // Generate token
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);

    return {
      user: sanitizeUser(user),
      token,
      message: 'Registration successful',
    };
  }

  /**
   * Login user
   */
  static async login(email: string, password: string): Promise<AuthResponse> {
    // Find user
    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw createError('Invalid email or password', 401);
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw createError('Invalid email or password', 401);
    }

    // Generate token
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);

    return {
      user: sanitizeUser(user),
      token,
      message: 'Login successful',
    };
  }

  /**
   * Get current user profile
   */
  static async getProfile(userId: number) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw createError('User not found', 404);
    }

    return sanitizeUser(user);
  }

  /**
   * Verify token and get user
   */
  static async verifyUser(userId: number) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw createError('User not found', 404);
    }

    return sanitizeUser(user);
  }
}