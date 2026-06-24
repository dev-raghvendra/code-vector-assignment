import { PaginationRequest } from "@/types/request.type";
import { NextFunction, Response } from "express";
import { ProductsApiError, ServerError, ValidationError } from "@/utils/error";
import { logger } from "@/utils/logger";

export function errorHandler(err: any, req: PaginationRequest, res: Response, next: NextFunction) {
    if (err instanceof ValidationError) {
        res.status(err.status).json({
            source: "validation",
            message: err.message,
            code: err.status
        });
        return;
    }

    if (err instanceof ProductsApiError) {
        res.status(err.status).json({
            source: "products_service",
            message: err.message,
            code: err.status
        });
        return;
    }

    if (err instanceof ServerError) {
        res.status(err.status).json({
            source: "gateway",
            message: err.message,
            code: err.status
        });
        return;
    }

    logger.err(`[UNEXPECTED_ERROR]: ${JSON.stringify(err, null, 2)}`);
    res.status(500).json({
        code: 500,
        message: "[ServerError]: Internal Server Error",
        source: "unknown"
    });
}

export function routeNotFoundHandler(req: PaginationRequest, res: Response) {
    res.status(404).json({
        code: 404,
        message: `Route ${req.method} ${req.originalUrl} not found.`,
        source: "gateway"
    });
}
