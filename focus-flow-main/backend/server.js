const express = require('express');
const cors = require('cors');
require('dotenv').config();
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes); // Includes /login and /register with rate limiting

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bornfire Backend is running securely' });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    const [{ default: interviewRoutes }, { default: resumeRoutes }] = await Promise.all([
      import('./interview/routes/interview.routes.js'),
      import('./interview/routes/resume.routes.js')
    ]);
    app.use('/api/interview', interviewRoutes);
    app.use('/api/resume', resumeRoutes);
  } catch (err) {
    console.error('Failed to mount InterviewAI routes:', err);
  }

  // Protected Bornfire API routes (mounted after /api/interview and /api/resume)
  app.use('/api', apiRoutes);

  app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    const status = err.message?.includes('PDF') ? 400 : 500;
    res.status(status).json({ success: false, message: err.message || 'Internal server error' });
  });

  app.listen(PORT, () => {
    console.log(`Bornfire Backend Server running on port ${PORT}`);
    console.log(`Test endpoint: http://localhost:${PORT}/health`);
  });
}

startServer();
