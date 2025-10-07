require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize, initializeDatabase } = require('./config/database');
const authMiddleware = require('./middleware/auth.middleware');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const groupRoutes = require('./routes/group.routes');
const permissionRoutes = require('./routes/permission.routes');
const menuRoutes = require('./routes/menu.routes');
const dashboardRoutes = require('./routes/dashboard.routes'); // ADD THIS

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Error handling for JSON parsing
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  next(err);
});

// Routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/groups', authMiddleware, groupRoutes);
app.use('/api/permissions', authMiddleware, permissionRoutes);
app.use('/api/menus', authMiddleware, menuRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes); // ADD THIS

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Database sync and server start
const PORT = process.env.PORT || 3001;

app.listen(PORT, async () => {
  try {
    await initializeDatabase();
    console.log(`
    ========================================
    Server is running on port ${PORT}
    API URL: http://localhost:${PORT}/api
    
    Default admin credentials:
    Username: admin
    Password: admin123
    ========================================
    `);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
});