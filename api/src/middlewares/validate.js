module.exports = (schemas) => (req, res, next) => {
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const parsed = schemas[key].safeParse(req[key]);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.validated = req.validated || {};
    req.validated[key] = parsed.data;
  }
  return next();
};
