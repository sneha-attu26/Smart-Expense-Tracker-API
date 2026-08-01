const AppError = require('../utils/AppError');

/**
 * Generic middleware factory: validates req[source] against a given zod schema.
 * source defaults to 'body'; pass 'query' for query-string validation.
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    console.log('After:', result.data);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => issue.message)
        .join(', ');
      return next(new AppError(message, 400, 'VALIDATION_ERROR'));
    }

    req[source] = result.data;
    console.log('Assigned:', req[source]);
    next();
  };
console.log('Validate source:', source);
console.log('Before:', req[source]);
console.log('Controller:', req.query);
}

module.exports = validate;