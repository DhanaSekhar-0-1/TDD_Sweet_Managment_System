// src/routes/mobileRoutes.ts
import { Router } from 'express';
import { MobileController } from '../controllers/mobileController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @route   GET /api/mobile/version
 * @desc    Get app version info
 * @access  Public
 */
router.get('/version', MobileController.getVersion);

/**
 * @route   GET /api/mobile/featured
 * @desc    Get featured sweets
 * @access  Public
 */
router.get('/featured', MobileController.getFeatured);

/**
 * @route   GET /api/mobile/categories
 * @desc    Get categories
 * @access  Public
 */
router.get('/categories', MobileController.getCategories);

/**
 * @route   POST /api/mobile/demo-purchase/:id
 * @desc    Demo purchase (no payment)
 * @access  Private
 */
router.post('/demo-purchase/:id', authenticate, MobileController.demoPurchase);

/**
 * @route   GET /api/mobile/health
 * @desc    Mobile API health check
 * @access  Public
 */
router.get('/health', MobileController.health);

export default router;