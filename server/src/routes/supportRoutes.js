import express from 'express';
import {
  createSupportTicket,
  subscribeNewsletter,
  uploadImage,
} from '../controllers/supportController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { supportTicketSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/tickets', optionalAuth, validateBody(supportTicketSchema), createSupportTicket);
router.post('/newsletter', subscribeNewsletter);
router.post('/upload', protect, upload.single('image'), uploadImage);

export default router;
