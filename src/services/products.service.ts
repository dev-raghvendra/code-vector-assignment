import { dbClient } from "@/db/client";
import { Category } from "@/generated/prisma/enums";

export class ProductService {
    async getPaginatedProducts(limit: number, cursor?: string, category?: Category) {
        const where = category ? { category } : {};

        const results = await dbClient.findManyProducts({
            where,
            orderBy: {
                createdAt: 'desc'
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            skip: cursor ? 1 : 0,
            select: {
                id: true,
                name: true,
                category: true,
                price: true,
                createdAt: true,
                updatedAt: true,
            }
        });

        const hasMore = results.length > limit;
        const data = hasMore ? results.slice(0, -1) : results;
        const nextCursor = hasMore ? data[data.length - 1].id : null;

        return {
            data,
            nextCursor,
            hasMore,
            count: data.length
        };
    }
}
