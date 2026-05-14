import 'dotenv/config';
import cors from 'cors';
import cron from 'node-cron';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Application from './models/Application.js';
import Job from './models/Job.js';
import authRoutes from './routes/auth.js';
import applicationRoutes from './routes/applications.js';
import jobRoutes from './routes/jobs.js';
import { seedDatabase } from './seedData.js';

const app = express();
const port = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = new Set([clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173']);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'hireflow-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

app.get('/api/stats/public', async (req, res, next) => {
  try {
    const [openJobs, companies, applications] = await Promise.all([
      Job.countDocuments({ isActive: true }),
      Job.distinct('company', { isActive: true }),
      Application.countDocuments(),
    ]);

    res.json({ openJobs, companies: companies.length, applications });
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors)[0].message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier' });
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Resume must be smaller than 5 MB' });
  }
  if (error.message === 'Only PDF resumes are allowed') {
    return res.status(400).json({ error: error.message });
  }

  console.error(error);
  res.status(500).json({ error: 'Something went wrong' });
});

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Copy server/.env.example to server/.env first.');
  }

  let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hireflow';

  if (process.env.USE_MEMORY_DB === 'true') {
    const memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
    console.log('Using in-memory MongoDB for this dev session');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');

  if (process.env.AUTO_SEED === 'true') {
    await seedDatabase();
    console.log('Demo data loaded');
  }

  cron.schedule('0 2 * * *', async () => {
    const result = await Job.updateMany(
      { isActive: true, deadline: { $lt: new Date() } },
      { isActive: false }
    );
    if (result.modifiedCount) console.log(`Closed ${result.modifiedCount} expired jobs`);
  });

  app.listen(port, () => {
    console.log(`HireFlow API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
