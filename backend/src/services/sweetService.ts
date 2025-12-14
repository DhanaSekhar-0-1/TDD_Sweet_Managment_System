// src/services/sweetService.ts
import { SweetModel } from '../models/Sweet';
import { CreateSweetDTO, UpdateSweetDTO, SearchSweetsQuery } from '../types';
import { createError } from '../middleware/errorHandler';

export class SweetService {
  /**
   * Create a new sweet
   */
  static async createSweet(data: CreateSweetDTO) {
    return await SweetModel.create(data);
  }

  /**
   * Get all sweets
   */
  static async getAllSweets() {
    return await SweetModel.findAll();
  }

  /**
   * Get sweet by ID
   */
  static async getSweetById(id: number) {
    const sweet = await SweetModel.findById(id);
    if (!sweet) {
      throw createError('Sweet not found', 404);
    }
    return sweet;
  }

  /**
   * Search sweets
   */
  static async searchSweets(filters: SearchSweetsQuery) {
    return await SweetModel.search(filters);
  }

  /**
   * Update sweet
   */
  static async updateSweet(id: number, data: UpdateSweetDTO) {
    // Check if sweet exists
    const existingSweet = await SweetModel.findById(id);
    if (!existingSweet) {
      throw createError('Sweet not found', 404);
    }

    const updatedSweet = await SweetModel.update(id, data);
    if (!updatedSweet) {
      throw createError('Failed to update sweet', 500);
    }

    return updatedSweet;
  }

  /**
   * Delete sweet
   */
  static async deleteSweet(id: number) {
    // Check if sweet exists
    const sweet = await SweetModel.findById(id);
    if (!sweet) {
      throw createError('Sweet not found', 404);
    }

    const deleted = await SweetModel.delete(id);
    if (!deleted) {
      throw createError('Failed to delete sweet', 500);
    }

    return { message: 'Sweet deleted successfully' };
  }

  /**
   * Purchase sweet
   */
  static async purchaseSweet(id: number, quantity: number) {
    // Get sweet
    const sweet = await SweetModel.findById(id);
    if (!sweet) {
      throw createError('Sweet not found', 404);
    }

    // Check if enough quantity available
    if (sweet.quantity < quantity) {
      throw createError(
        `Not enough stock. Available: ${sweet.quantity}, Requested: ${quantity}`,
        400
      );
    }

    // Update quantity (decrease)
    const updatedSweet = await SweetModel.updateQuantity(id, -quantity);
    if (!updatedSweet) {
      throw createError('Failed to process purchase', 500);
    }

    return updatedSweet;
  }

  /**
   * Restock sweet
   */
  static async restockSweet(id: number, quantity: number) {
    // Check if sweet exists
    const sweet = await SweetModel.findById(id);
    if (!sweet) {
      throw createError('Sweet not found', 404);
    }

    // Update quantity (increase)
    const updatedSweet = await SweetModel.updateQuantity(id, quantity);
    if (!updatedSweet) {
      throw createError('Failed to restock sweet', 500);
    }

    return updatedSweet;
  }

  /**
   * Get categories
   */
  static async getCategories() {
    return await SweetModel.getCategories();
  }

  /**
   * Get featured sweets
   */
  static async getFeaturedSweets(limit: number = 10) {
    return await SweetModel.getFeatured(limit);
  }
}