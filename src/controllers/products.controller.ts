import { ProductService } from "@/services/products.service";
import { PaginationRequest } from "@/types/request.type";
import { NextFunction, Response } from "express";
import { matchedData } from "express-validator";

const productService = new ProductService();

export async function getPaginatedProducts(req: PaginationRequest, res: Response, next: NextFunction) {
    try {
        const { cursor, category, limit } = matchedData(req);
        const products = await productService.getPaginatedProducts(limit, cursor, category);
        res.status(200).json({
            ...products,
            code: 200
        });
    } catch (error) {
        next(error);
    }
}
