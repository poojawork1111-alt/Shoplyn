import express from 'express';
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../controllers/addressController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { addressSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(protect);
router.get('/', getAddresses);
router.post('/', validateBody(addressSchema), createAddress);
router.put('/:id', validateBody(addressSchema), updateAddress);
router.delete('/:id', deleteAddress);
router.patch('/:id/default', setDefaultAddress);

export default router;
