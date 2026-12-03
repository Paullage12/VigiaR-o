module.exports = (req, res, next) => {
  const startedAt = process.hrtime.bigint();
  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    process.stdout.write(`${JSON.stringify({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      elapsedMs: Math.round(elapsedMs)
    })}\n`);
  });
  next();
};
