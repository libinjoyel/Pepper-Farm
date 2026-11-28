export const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Server Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'An unexpected server error occurred. Please try again.';

  res.status(statusCode).json({
    success: false,
    message: err.message || message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};

