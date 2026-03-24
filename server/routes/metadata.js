import express from 'express';
import {
  getAllBps,
  createBps,
  updateBps,
  deleteBps,
  getAllBranches,
  createBranch,
  updateBranch,
  deleteBranch,
} from '../controllers/metadataController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/bps', getAllBps);
router.post('/bps', requireAdmin, createBps);
router.put('/bps/:id', requireAdmin, updateBps);
router.delete('/bps/:id', requireAdmin, deleteBps);

router.get('/branches', getAllBranches);
router.post('/branches', requireAdmin, createBranch);
router.put('/branches/:id', requireAdmin, updateBranch);
router.delete('/branches/:id', requireAdmin, deleteBranch);

export default router;
