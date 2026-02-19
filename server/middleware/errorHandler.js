// Centralized error handler — Express calls this whenever a route calls next(err).
// By keeping all error formatting in one place, we ensure every error
// response looks the same. Without this, different routes might return
// errors in different shapes, which makes the frontend harder to write.

module.exports = (err, req, res, next) => {
  console.error(err.stack);

  const status = err.status || 500;
  const message = err.message || 'Something went wrong on the server.';

  res.status(status).json({ error: message });
};
