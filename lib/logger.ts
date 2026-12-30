import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "web" },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/** Every line written through this logger carries the request's correlation id. */
export function requestLogger(headers: { get(name: string): string | null }) {
  return logger.child({ correlationId: headers.get("x-correlation-id") });
}
