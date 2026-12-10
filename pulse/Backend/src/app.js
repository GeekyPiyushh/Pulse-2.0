import express from 'express';
import cors from 'cors';
import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Middleware configuration
const rawClientUrls = (process.env.CLIENT_URL || '')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

if (process.env.VERCEL_URL) {
  rawClientUrls.push(`https://${process.env.VERCEL_URL}`.replace(/\/+$/, ''));
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  rawClientUrls.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, ''));
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || rawClientUrls.length === 0) {
        return callback(null, true);
      }
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (rawClientUrls.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root & Health Check Endpoints (Public)
app.get('/', (req, res) => {
  res.status(200).json({
    data: {
      status: 'ok',
      service: 'PULSE Backend API',
      health: '/api/health',
    },
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    data: {
      status: 'ok',
      message: 'PULSE API is running',
    },
  });
});

// Ensure MongoDB connection is established in serverless environments (e.g. Vercel)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Authentication & User Management Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Operational API Routes
app.use('/api/events', eventRoutes);
app.use('/api', volunteerRoutes);
app.use('/api', assignmentRoutes);
app.use('/api', taskRoutes);
app.use('/api', incidentRoutes);
app.use('/api', announcementRoutes);
app.use('/api', activityRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', eventRoutes);

// Central Error Handler
app.use(errorHandler);

export default app;
