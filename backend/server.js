import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import schemeRoutes from './routes/schemeRoutes.js';
import userRoutes from './routes/userRoutes.js';
import onboardingRoutes from './routes/onboardingRoutes.js';

const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  }),
);
app.use(express.json());

app.get('/health', (req, res) => {
  return res.status(200).json({ success: true, message: 'VikasLink backend is running.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/onboarding', onboardingRoutes);

app.use((req, res) => {
  return res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
    error: err.message,
  });
});

// ✅ Hardcode 5001 as the fallback to match your .env
const PORT = Number(process.env.PORT || 5001);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
