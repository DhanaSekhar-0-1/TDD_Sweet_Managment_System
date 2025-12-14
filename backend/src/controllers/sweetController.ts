// src/controllers/sweetController.ts
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { SweetService } from '../services/sweetService';

export class SweetController {
  /**
   * Create a new sweet
   * POST /api/sweets
   */
  static async createSweet(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const sweet = await SweetService.createSweet(req.body);

      res.status(201).json({
        message: 'Sweet created successfully',
        sweet,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all sweets
   * GET /api/sweets
   */
  static async getAllSweets(req: Request, res: Response, next: NextFunction) {
    try {
      const sweets = await SweetService.getAllSweets();

      res.status(200).json({
        sweets,
        count: sweets.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get sweet by ID
   * GET /api/sweets/:id
   */
  static async getSweetById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const sweet = await SweetService.getSweetById(id);

      res.status(200).json({ sweet });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search sweets
   * GET /api/sweets/search
   */
  static async searchSweets(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const filters = {
        name: req.query.name as string,
        category: req.query.category as string,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      };

      const sweets = await SweetService.searchSweets(filters);

      res.status(200).json({
        sweets,
        count: sweets.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update sweet
   * PUT /api/sweets/:id
   */
  static async updateSweet(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const id = parseInt(req.params.id);
      const sweet = await SweetService.updateSweet(id, req.body);

      res.status(200).json({
        message: 'Sweet updated successfully',
        sweet,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete sweet
   * DELETE /api/sweets/:id
   */
  static async deleteSweet(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const result = await SweetService.deleteSweet(id);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Purchase sweet
   * POST /api/sweets/:id/purchase
   */
  static async purchaseSweet(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const id = parseInt(req.params.id);
      const { quantity } = req.body;

      const sweet = await SweetService.purchaseSweet(id, quantity);

      res.status(200).json({
        message: 'Purchase successful',
        sweet,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Restock sweet
   * POST /api/sweets/:id/restock
   */
  static async restockSweet(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const id = parseInt(req.params.id);
      const { quantity } = req.body;

      const sweet = await SweetService.restockSweet(id, quantity);

      res.status(200).json({
        message: 'Restock successful',
        sweet,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get categories
   * GET /api/sweets/categories
   */
  static async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await SweetService.getCategories();

      res.status(200).json({ categories });
    } catch (error) {
      next(error);
    }
  }
}