const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { apiLimiter, authLimiter } = require('./middleware/rateLimit');

dotenv.config();

if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is required');
}
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required');
}

connectDB();

const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('CORS not allowed for this origin'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));
app.use(apiLimiter);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/issues',   require('./routes/issues'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/users',    require('./routes/users'));

app.get('/', (req, res) => {
  res.json({ message: 'NagarSeva API is running!' });
});

app.use((error, req, res, next) => {
  const isMulterError =
    error.name === 'MulterError' ||
    error.message?.includes('Only JPG, PNG, and WEBP');
  if (isMulterError) {
    return res.status(400).json({ message: error.message });
  }
  if (error.message?.includes('CORS not allowed')) {
    return res.status(403).json({ message: 'Origin not allowed' });
  }
  return res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
