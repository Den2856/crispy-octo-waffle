export class AppError extends Error {
    statusCode;
    constructor(message, statusCode = 500) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
    }
}
export function notFoundHandler(request, response) {
    response.status(404).json({
        message: `Route ${request.originalUrl} not found`
    });
}
export function errorHandler(error, request, response, next) {
    console.error(error);
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    response.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : "Internal server error"
    });
}
