import express from "express";
import cors from "cors";
import path from "path";
import rateLimit from "express-rate-limit";
import { productRouter } from "@/routes/products.route";
import { errorHandler, routeNotFoundHandler } from "@/middleware/err.middleware";

const app = express();

app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 429, message: "Too many requests, please try again later.", source: "gateway" }
});
app.use(limiter);

// Serve frontend
app.use(express.static(path.join(__dirname, "../public")));

app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/products", productRouter);

app.use(routeNotFoundHandler);
app.use(errorHandler);


export default app;
