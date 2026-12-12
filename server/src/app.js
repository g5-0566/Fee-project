import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { testDatabaseConnection } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import businessRoutes from './routes/businessRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import staffRoutes from './routes/staffRoutes.js';

dotenv.config();

const app = express();

app.use(helmet());
// CLIENT_URL may hold several comma-separated origins. When the site and the API
// are served from the same Vercel domain the browser never needs CORS at all.
const allowedOrigins = (process.env.CLIENT_URL || 'http://127.0.0.1:5173,http://localhost:5173')
  .split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
if (!process.env.VERCEL) app.use(morgan('dev'));

app.get('/api/health', async (req, res) => {
  try {
    await testDatabaseConnection();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      database: 'not connected',
      message: 'Start MySQL and import database/schema.sql and database/seed.sql.',
      details: error.code
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/staff', staffRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
