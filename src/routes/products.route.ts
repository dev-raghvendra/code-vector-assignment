import { getPaginatedProducts } from "@/controllers/products.controller";
import { validatePaginationProps } from "@/middleware/validator.middleware";
import { Router } from "express";

export const productRouter = Router();

productRouter.get("/", validatePaginationProps, getPaginatedProducts);
