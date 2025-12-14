// src/controllers/mobileController.ts
import { Request, Response, NextFunction } from 'express';
import { SweetService } from '../services/sweetService';

export class MobileController {
  /**
   * Get app version info
   * GET /api/mobile/version
   */
  static async getVersion(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(200).json({
        version: '1.0.0',
        minVersion: '1.0.0',
        updateRequired: false,
        message: 'Sweet Shop Mobile - Demo Version',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get featured sweets (limited for mobile)
   * GET /api/mobile/featured
   */
  static async getFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const sweets = await SweetService.getFeaturedSweets(limit);

      res.status(200).json({
        sweets,
        count: sweets.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get categories for mobile
   * GET /api/mobile/categories
   */
  static async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await SweetService.getCategories();

      res.status(200).json({ categories });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Demo purchase (no payment required)
   * POST /api/mobile/demo-purchase/:id
   */
  static async demoPurchase(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const quantity = req.body.quantity || 1;

      // In demo mode, we still decrease quantity but don't require payment
      const sweet = await SweetService.purchaseSweet(id, quantity);

      res.status(200).json({
        message: 'Demo purchase successful! (No payment required)',
        sweet,
        notice: 'This is a demo application for showcase purposes.',
        demoMode: true,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Health check for mobile
   * GET /api/mobile/health
   */
  static async health(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(200).json({
        status: 'ok',
        service: 'Sweet Shop Mobile API',
        timestamp: new Date().toISOString(),
        demoMode: process.env.DEMO_MODE === 'true',
      });
    } catch (error) {
      next(error);
    }
  }
}