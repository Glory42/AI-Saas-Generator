import { ArgumentsHost, Catch, type ExceptionFilter } from "@nestjs/common";
import type { Request, Response } from "express";
import { sendErrorResponse } from "../errors/error-response";

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    sendErrorResponse(exception, context.getRequest<Request>(), context.getResponse<Response>());
  }
}
