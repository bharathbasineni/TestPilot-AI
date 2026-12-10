function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  // Mongoose schema validation error
  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((err) => ({
      field: err.path,
      message: err.message,
    }));
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details,
    });
  }

  // Mongoose invalid ObjectId cast error
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: `Invalid ${error.path || 'identifier'} format`,
    });
  }

  // MongoDB duplicate key error
  if (error.code === 11000) {
    const fields = Object.keys(error.keyValue || {});
    const fieldName = fields[0] || 'field';
    return res.status(409).json({
      success: false,
      error: `A record with this ${fieldName} already exists`,
    });
  }

  // Malformed JSON request body
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON payload',
    });
  }

  const statusCode = error.statusCode || error.status || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  const payload = {
    success: false,
    error: statusCode >= 500 && !error.statusCode ? 'Internal Server Error' : error.message,
  };

  if (error.details) {
    payload.details = error.details;
  }

  return res.status(statusCode).json(payload);
}

export default errorHandler;
