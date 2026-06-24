import { Request } from "express";

export interface PaginationRequest  extends Request {
    query:{
        category?:string,
        cursor?:string,
        limit?:string
    }
}