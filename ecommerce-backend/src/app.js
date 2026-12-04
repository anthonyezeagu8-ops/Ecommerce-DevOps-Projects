const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

const env = require('./config/env');
const logger = require('./utils/logger');
const routes = require('./routes');
const paymentController = require('./controllers/paymentController');
const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.ALLOWED_ORIGINS,
    credentials: true,
  })
);

// Request logging
app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

app.use(compression());

// The Paystack webhook needs the raw request body to verify its signature,
// so it must be registered BEFORE the JSON body parser below.
app.post(
  '/api/v1/payments/webhook',
  express.raw({ type: 'application/json' }),
  (req, res, next) => {
    req.rawBody = req.body;
    try {
      req.body = JSON.parse(req.body.toString('utf8'));
    } catch (err) {
      req.body = {};
    }
    next();
  },
  paymentController.paystackWebhook
);

// Body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// Sanitize data against NoSQL query injection
app.use(mongoSanitize());
// Prevent HTTP parameter pollution
app.use(hpp());

// Rate limiting on all API routes
app.use('/api', apiLimiter);

// Root route — mainly so Render's (and any uptime monitor's) GET/HEAD "/" pings
// get a clean 200 instead of tripping the 404 handler and logging as an error.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: `${env.APP_NAME} is running.`,
    docs: '/health',
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

app.use('/api/v1', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
