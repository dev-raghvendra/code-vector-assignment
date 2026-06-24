import { PrismaClient, Category} from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v7 } from "uuid";
import {  SECRETS } from "@/config/config";

const prisma = new PrismaClient({
    adapter:new PrismaPg({
        connectionString:SECRETS.DATABASE_URL
    })
})

async function main(){
    const categories: Category[] = [
    'Electronics', 'Clothing', 'Books', 'Home', 'Sports',
    'Food', 'Toys', 'Beauty', 'Furniture', 'Accessories',
  ];

    const products  = Array.from({length:200000},(_,i)=>({
        name:`Product ${i+1}`,
        id:v7(),
        category:categories[i%categories.length],
        price:parseFloat((Math.random() * 1000).toFixed(2))
    }))

     console.log('🚀 Seeding 200,000 products...');
     const result = await prisma.product.createMany({
       data: products,
     });

     console.log(`✅ Created ${result.count} products!`); 
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });