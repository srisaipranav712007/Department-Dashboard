import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import apiRouter from './routes/api';
import { initSocketServer } from './services/socketService';
import { recalculateAllKPIs } from './services/kpiService';
import { recalculateAccreditationStats } from './services/accreditationService';
import { prisma } from './config/prisma';

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Setup Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173', CLIENT_URL],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

initSocketServer(io);

// Middleware
app.use(
  cors({
    origin: true, // Allow dev origins
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

// Health check (root level)
app.get('/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    // Test actual DB connection with a lightweight query
    await prisma.$runCommandRaw({ ping: 1 });
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'disconnected';
  }
  res.json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    service: 'CSM Department Analytics Server',
    version: '1.0.0',
  });
});

// API-level health check
app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'disconnected';
  }
  res.json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    service: 'CSM Department Analytics Server',
    version: '1.0.0',
  });
});

// API Routes
app.use('/api', apiRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Server Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server & trigger initial KPI sync
server.listen(PORT, async () => {
  console.log(`=======================================================`);
  console.log(`🚀 CSM Department Analytics & Command Center Server`);
  console.log(`🌐 Server running on http://localhost:${PORT}`);
  console.log(`🔌 Socket.IO initialized for real-time data sync`);
  console.log(`📁 Uploads served from: ${uploadDir}`);
  console.log(`=======================================================`);

  // Test MongoDB connection
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    console.log('✅ MongoDB Atlas connected successfully.');
  } catch (dbError) {
    console.error('❌ MongoDB connection failed. Check your IP whitelist in Atlas Network Access.');
    console.error('   Ensure 0.0.0.0/0 or your current IP is whitelisted.');
  }

  try {
    await recalculateAllKPIs();
    await recalculateAccreditationStats();
    console.log('✅ Initial Department KPIs and Accreditation scores calculated.');
  } catch (error) {
    console.warn('Initial KPI calculation note (will retry after DB seed):', error);
  }
});
