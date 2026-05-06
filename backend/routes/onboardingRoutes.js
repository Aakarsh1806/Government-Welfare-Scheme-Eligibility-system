import express from 'express';
import { registerWithDocuments } from '../controllers/onboardingController.js';

const router = express.Router();

router.post('/register', registerWithDocuments);

export default router;
