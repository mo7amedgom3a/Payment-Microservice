import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config/index.js';
import healthRoutes from './routes/healthRoutes.js';
import planRoutes from './routes/planRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { logger } from './utils/logger.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.frontend.url
}));
app.use('/api/payment/webhook/stripe', express.raw({ type: 'application/json' }));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req: Request, _res: Response, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'Payment Microservice API',
    version: '1.0.0',
    status: 'running',
  });
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check routes
app.use('/api', healthRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/users', userRoutes);


// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

export default app;
