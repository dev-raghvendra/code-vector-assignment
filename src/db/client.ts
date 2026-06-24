import { SECRETS } from "@/config/config";
import { PrismaClient } from "@/generated/prisma/client";
import { ProductFindManyArgs } from "@/generated/prisma/models";
import { PrismaPg } from "@prisma/adapter-pg";

export class DatabaseClient {
    private client = new PrismaClient({
        adapter:new PrismaPg({
            connectionString:SECRETS.DATABASE_URL
        })
    })

    async findManyProducts(p:ProductFindManyArgs){
       return this.client.product.findMany(p)
    }

    async connectDB(){
        await this.client.$queryRaw`SELECT 1`;
    }
}

export const dbClient = new DatabaseClient()