import { HttpException } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { logger } from "../utils/logger";
import { AppError, type ErrorCode } from "./app-error";

type BodyParserError = Error & { type?: string };

const send = (res: Response, status: number, code: ErrorCode, message: string, details?: unknown): void => {
  res.status(status).json({ error: { message, code, ...(details === undefined ? {} : { details }) } });
};

const codeForStatus = (status: number): ErrorCode => {
  if (status === 404) return "NOT_FOUND";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 409) return "CONFLICT";
  if (status === 413) return "PAYLOAD_TOO_LARGE";
  if (status === 415) return "UNSUPPORTED_MEDIA";
  if (status >= 500) return "INTERNAL_SERVER_ERROR";
  return "BAD_REQUEST";
};

export const sendErrorResponse = (err: unknown, req: Request, res: Response): void => {
  if (res.headersSent) return;

  if (err instanceof AppError) {
    send(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (err instanceof MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      send(res, 413, "PAYLOAD_TOO_LARGE", "Image must be 10 MB or smaller");
      return;
    }
    send(res, 400, "BAD_REQUEST", "Send exactly one file in the 'image' field");
    return;
  }

  if (err instanceof HttpException) {
    const status = err.getStatus();
    if (status === 400) {
      send(res, 400, "MALFORMED_BODY", "Malformed request body");
      return;
    }
    if (status === 413) {
      send(res, 413, "PAYLOAD_TOO_LARGE", "Request body too large");
      return;
    }
    const message = status === 404 ? `Route ${req.method} ${req.path} not found` : err.message;
    send(res, status, codeForStatus(status), message);
    return;
  }

  const bodyError = err as BodyParserError;
  if (bodyError.type === "entity.too.large") {
    send(res, 413, "PAYLOAD_TOO_LARGE", "Request body too large");
    return;
  }
  if (bodyError.type?.startsWith("entity.parse")) {
    send(res, 400, "MALFORMED_BODY", "Malformed request body");
    return;
  }

  const requestLogger = (req as Request & { log?: typeof logger }).log ?? logger;
  requestLogger.error({ err }, "Unhandled error");
  send(res, 500, "INTERNAL_SERVER_ERROR", "Internal server error");
};

export const notFoundHandler = (req: Request, res: Response): void => {
  send(res, 404, "NOT_FOUND", `Route ${req.method} ${req.path} not found`);
};

export const errorMiddleware = (err: unknown, req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    next(err);
    return;
  }
  sendErrorResponse(err, req, res);
};
