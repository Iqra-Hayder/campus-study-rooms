// One JSON log line per request, tagged with the caller's correlation id.
module.exports = (handler) => (req, res) => {
  const started = Date.now();
  res.on("finish", () =>
    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        service: "booking-api",
        correlationId: req.headers["x-correlation-id"] ?? null,
        method: req.method,
        path: req.url,
        status: res.statusCode,
        durationMs: Date.now() - started,
      }),
    ),
  );
  return handler(req, res);
};
