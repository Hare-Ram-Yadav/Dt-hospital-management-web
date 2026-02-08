// central error handler middleware (not used by default, but available)
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  console.error(err.stack || err);
  if (req.xhr || req.headers.accept.indexOf('json') > -1) {
    return res.status(status).json({ error: err.message || 'Internal Server Error' });
  }
  res.status(status).render('error', { message: err.message, error: { status, message: err.message } });
};

module.exports = errorHandler;
