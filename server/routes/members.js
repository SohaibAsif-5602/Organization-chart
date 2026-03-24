import express from 'express';
import { getAllMembers, addMember, updateMember, deleteMember } from '../controllers/membersController.js';
import { requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getAllMembers);
router.post('/', requireAdmin, upload.single('image'), addMember);
router.put('/:id', requireAdmin, upload.single('image'), updateMember);
router.delete('/:id', requireAdmin, deleteMember);

export default router;
