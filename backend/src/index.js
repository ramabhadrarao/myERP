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

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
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
app.use('/api', authMiddleware); // Protect all routes below
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/menus', menuRoutes);

// Database sync and server start
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
    await initializeDatabase();
    console.log(`Server is running on port ${PORT}`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
});