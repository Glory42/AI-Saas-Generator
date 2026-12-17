import pino from "pino";

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

export const logger = pino({
  level: nodeEnv === "test" ? "silent" : isProduction ? "info" : "debug",
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "res.headers['set-cookie']"],
    remove: true,
  },
  ...(isProduction || nodeEnv === "test"
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: { colorize: true, ignore: "pid,hostname", translateTime: "HH:MM:ss" },
        },
      }),
});
