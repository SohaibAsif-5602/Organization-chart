import express from 'express';
import { loginAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', loginAdmin);

export default router;
