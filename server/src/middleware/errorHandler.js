export function handleRouteError(err, res, next) {
  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      error: 'Validation failed',
      details: details.length > 0 ? details : [err.message]
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid ${err.path || 'id'}`
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'Resource already exists'
    });
  }

  return next(err);
}

export function apiNotFound(req, res) {
  return res.status(404).json({
    error: 'Not found'
  });
}

export function errorMiddleware(err, req, res, _next) {
  if (err instanceof SyntaxError && (err.status === 400 || err.type === 'entity.parse.failed')) {
    return res.status(400).json({
      error: 'Malformed JSON body'
    });
  }

  return res.status(500).json({
    error: 'Something went wrong'
  });
}
