import express from 'express';
import { getAllSchemes, getRecommendations, getSchemeById } from '../controllers/schemeController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/all', getAllSchemes);
router.get('/recommendations', verifyToken, getRecommendations);
router.get('/:id', getSchemeById);

export default router;
