// src/middleware/errorHandler.js

/**
 * Centralized Express error handler.
 * Always returns a consistent JSON shape.
 */
export function errorHandler(err, req, res, _next) {
  const status  = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  // Don't leak stack traces in production
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${req.method}] ${req.path} — ${status}: ${message}`);
    console.error(err.stack);
  }

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}
