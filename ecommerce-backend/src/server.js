const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const logger = require('./utils/logger');

process.on('uncaughtException', (err) => {
  logger.error(`UNCAUGHT EXCEPTION: ${err.message}`);
  logger.error(err.stack);
  process.exit(1);
});

let server;

(async () => {
  await connectDB();

  server = app.listen(env.PORT, () => {
    logger.info(`${env.APP_NAME} running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`Health check: ${env.APP_URL}/health`);
  });
})();

process.on('unhandledRejection', (err) => {
  logger.error(`UNHANDLED REJECTION: ${err.message}`);
  logger.error(err.stack);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully.');
  if (server) server.close(() => logger.info('Process terminated.'));
});
