import { Category } from "@/generated/prisma/enums";
import { ValidationError } from "@/utils/error";
import { NextFunction, Request, Response } from "express";
import { query, validationResult } from "express-validator";

export function handleValidationError(req: Request, res: Response, next: NextFunction) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return next(
            new ValidationError(`${errors.array().map((e) => e.msg).join(", ")}`)
        );
    }
    next();
}

const categories: Category[] = [
    'Electronics', 'Clothing', 'Books', 'Home', 'Sports',
    'Food', 'Toys', 'Beauty', 'Furniture', 'Accessories',
];

// UUID v4 and v7 pattern
const cursorPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const validatePaginationProps = [
    query('cursor')
        .optional()
        .matches(cursorPattern)
        .withMessage("Enter a valid UUID 'cursor' query value"),
    query('limit')
        .default(50)
        .isInt({ min: 1, max: 200 })
        .withMessage("'limit' must be a number between 1 and 200")
        .toInt(),
    query('category')
        .optional()
        .isIn(categories)
        .withMessage(`'category' must be one of: ${categories.join(', ')}`),
    handleValidationError
];
