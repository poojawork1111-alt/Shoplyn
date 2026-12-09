import express from 'express';
import {
  getBrands,
  getBrandBySlug,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brandController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBrands);
router.get('/:slug', getBrandBySlug);
router.post('/', protect, requireAdmin, createBrand);
router.put('/:id', protect, requireAdmin, updateBrand);
router.delete('/:id', protect, requireAdmin, deleteBrand);

export default router;
