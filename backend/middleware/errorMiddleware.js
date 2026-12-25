const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join('. ');
  } else if (err.code === 11000) {
    status = 409;
    message = 'An account with this email already exists';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired or invalid, please log in again';
  } else if (err.name === 'CastError') {
    status = 400;
    message = err.kind === 'ObjectId' ? 'Invalid ID' : `Invalid value for ${err.path}`;
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'The photos are too large. Remove one and try again.';
  }

  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };