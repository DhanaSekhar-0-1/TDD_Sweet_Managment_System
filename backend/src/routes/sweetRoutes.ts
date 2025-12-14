// src/routes/sweetRoutes.ts
import { Router } from 'express';
import { SweetController } from '../controllers/sweetController';
import { authenticate, isAdmin } from '../middleware/auth';
import {
  createSweetValidator,
  updateSweetValidator,
  searchSweetsValidator,
  purchaseValidator,
  restockValidator,
} from '../middleware/validators';

const router = Router();

/**
 * @route   GET /api/sweets
 * @desc    Get all sweets
 * @access  Public
 */
router.get('/', SweetController.getAllSweets);

/**
 * @route   GET /api/sweets/search
 * @desc    Search sweets
 * @access  Public
 */
router.get('/search', searchSweetsValidator, SweetController.searchSweets);

/**
 * @route   GET /api/sweets/categories
 * @desc    Get all categories
 * @access  Public
 */
router.get('/categories', SweetController.getCategories);

/**
 * @route   GET /api/sweets/:id
 * @desc    Get sweet by ID
 * @access  Public
 */
router.get('/:id', SweetController.getSweetById);

/**
 * @route   POST /api/sweets
 * @desc    Create a new sweet
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  createSweetValidator,
  SweetController.createSweet
);

/**
 * @route   PUT /api/sweets/:id
 * @desc    Update sweet
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  updateSweetValidator,
  SweetController.updateSweet
);

/**
 * @route   DELETE /api/sweets/:id
 * @desc    Delete sweet
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, isAdmin, SweetController.deleteSweet);

/**
 * @route   POST /api/sweets/:id/purchase
 * @desc    Purchase sweet
 * @access  Private
 */
router.post(
  '/:id/purchase',
  authenticate,
  purchaseValidator,
  SweetController.purchaseSweet
);

/**
 * @route   POST /api/sweets/:id/restock
 * @desc    Restock sweet
 * @access  Private (Admin only)
 */
router.post(
  '/:id/restock',
  authenticate,
  isAdmin,
  restockValidator,
  SweetController.restockSweet
);

export default router;