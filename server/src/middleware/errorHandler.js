export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || 500;
  const hideMessage = status >= 500 && process.env.NODE_ENV === 'production';
  if (status >= 500) console.error(error);
  res.status(status).json({
    message: hideMessage ? 'Something went wrong on the server.' : error.message || 'Something went wrong.',
    details: process.env.NODE_ENV === 'production' ? undefined : error.code || error.sqlMessage
  });
}
