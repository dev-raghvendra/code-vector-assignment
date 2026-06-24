import "dotenv/config";
import { Category } from "@/generated/prisma/client";
import { v7 } from "uuid";
import { SECRETS } from "@/config/config";
import pg from "pg";
import copyFrom from "pg-copy-streams";
import { Readable } from "stream";

const categories: Category[] = [
  'Electronics', 'Clothing', 'Books', 'Home', 'Sports',
  'Food', 'Toys', 'Beauty', 'Furniture', 'Accessories',
];

async function main() {
  console.log('📦 Generating 200,000 products...');

  const csv = Array.from({ length: 200000 }, (_, i) => {
    const id = v7();
    const name = `Product ${i + 1}`;
    const category = categories[i % categories.length];
    const price = (Math.random() * 1000).toFixed(2);
    return `${id},"${name}",${category},${price}`;
  }).join('\n');

  console.log('🚀 Inserting via COPY...');

  const client = new pg.Client({ connectionString: SECRETS.DATABASE_URL });
  await client.connect();

  const stream = client.query(
    copyFrom.from(`COPY "Product" (id, name, category, price) FROM STDIN WITH (FORMAT csv)`)
  );

  await new Promise<void>((res, rej) => {
    const readable = Readable.from([csv]);
    readable.pipe(stream);
    stream.on('finish', res);
    stream.on('error', rej);
  });

  await client.end();
  console.log('✅ Seeded 200,000 products!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});