// Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
module.exports = function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  // 'finish' fires after the response is sent, so the final status code is known
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[${req.method}] [${req.originalUrl.split('?')[0]}] [${res.statusCode}] [${ms.toFixed(1)} ms]`);
  });
  next();
};
