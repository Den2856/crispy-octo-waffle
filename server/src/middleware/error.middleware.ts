import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({
    message: `Route ${request.originalUrl} not found`
  });
}

export function errorHandler(
  error: unknown,
  request: Request,
  response: Response,
  next: NextFunction
): void {
  console.error(error);

  const statusCode = error instanceof AppError ? error.statusCode : 500;

  response.status(statusCode).json({
    success: false,
    message: error instanceof Error ? error.message : "Internal server error"
  });
}
