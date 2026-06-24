# CodeVector Take-Home — Product Browser API

Live URL: `https://YOUR_RENDER_URL.onrender.com`
Repo: `https://github.com/YOUR_USERNAME/YOUR_REPO`

---

## What I built

A Node.js + TypeScript + Express backend that serves ~200,000 products with cursor-based pagination, category filtering, and a simple browser frontend. The whole thing is one deployable service — the backend also serves the frontend HTML.

**Stack:** Node.js · TypeScript · Express · Prisma · PostgreSQL (Neon)

---

## Key decisions

### Cursor-based pagination (not offset)

Offset pagination (`LIMIT x OFFSET y`) gets slower as pages increase because Postgres still has to scan and discard the first `y` rows. On 200k rows this becomes noticeable by page 50.

Cursor pagination works differently: it uses the last-seen row's `id` as a bookmark and asks Postgres for rows *after* that point using `WHERE id < $cursor ORDER BY created_at DESC`. The index can seek directly to the cursor position — O(log n) instead of O(n).

This also solves the "concurrent writes" problem from the task spec. With offset pagination, if 50 new products are inserted while you're on page 2, every subsequent page shifts by 50 — you'd see duplicates or skip rows. With a cursor, you're anchored to a specific row, so inserts/updates to other rows don't affect your position at all.

### Composite index

```sql
@@index([category, createdAt(sort: Desc)])
```

This index covers both the `WHERE category = $1` filter and the `ORDER BY created_at DESC` sort in a single index scan, avoiding a separate sort step.

### Optional category filter

The original code required a category — I made it optional so you can browse all products or filter to one category. The service builds the `where` clause dynamically.

---

## Schema

```prisma
model Product {
  id        String    @id @default(dbgenerated("gen_random_uuid()"))
  name      String
  category  Category
  price     Decimal   @db.Decimal(10, 2)
  createdAt DateTime? @default(now())
  updatedAt DateTime? @updatedAt

  @@index([category])
  @@index([createdAt])
  @@index([category, createdAt(sort: Desc)])
}
```

---

## API

### `GET /api/products`

| Parameter  | Type   | Required | Default | Notes                                    |
|------------|--------|----------|---------|------------------------------------------|
| `limit`    | int    | No       | 50      | Max 200                                  |
| `cursor`   | string | No       | —       | UUID of last seen product (for next page)|
| `category` | string | No       | —       | One of the 10 enum values                |

**Response:**
```json
{
  "code": 200,
  "data": [ { "id": "...", "name": "...", "category": "Electronics", "price": "149.99", "createdAt": "...", "updatedAt": "..." } ],
  "nextCursor": "uuid-of-last-item-or-null",
  "hasMore": true,
  "count": 50
}
```

**First page:** `GET /api/products?limit=50&category=Electronics`

**Next page:** `GET /api/products?limit=50&category=Electronics&cursor=<nextCursor from previous response>`

---

## Seed script

```bash
npm run seed
```

Generates 200,000 products using `Array.from` in a single pass, then inserts them with Prisma's `createMany` in one bulk statement — not a loop. Each product gets a UUIDv7 (time-ordered) so `createdAt` ordering is consistent. Categories cycle across all 10 enum values.

---

## Running locally

```bash
# 1. Install dependencies
npm install

# 2. Set your database URL
echo 'DATABASE_URL="postgresql://..."' > .env

# 3. Push schema and generate client
npx prisma migrate deploy
npx prisma generate

# 4. Seed data
npm run seed

# 5. Start dev server
npm run dev
```

Open `http://localhost:3000` for the frontend.

---

## Deployment

**Database:** [Neon](https://neon.tech) — free Postgres, no credit card. Copy the connection string into your environment variables.

**Backend:** [Render](https://render.com) — free web service.

| Setting       | Value               |
|---------------|---------------------|
| Build command | `npm install && npx prisma generate && npm run build` |
| Start command | `npm start`         |
| Env var       | `DATABASE_URL`      |

---

## What I'd improve with more time

- **Total count endpoint** — a separate `COUNT(*)` query (possibly cached in Redis) to show "200,000 products total" in the UI without slowing pagination
- **Search** — full-text search via Postgres `tsvector` or a prefix index on `name`
- **Keyset pagination on multiple columns** — using `(created_at, id)` as a composite cursor handles ties in `created_at` more precisely
- **Connection pooling** — use PgBouncer or Neon's built-in pooler to handle concurrent requests better on the free tier
- **Tests** — at minimum, integration tests for the pagination cursor logic

---

## How I used AI

I used Claude to:
- Write the boilerplate Express/TypeScript wiring (`server.ts`, middleware setup)
- Generate the frontend HTML/CSS/JS — the task said UI code isn't graded, so I let AI handle it fully
- Help me think through the cursor vs offset tradeoff (I already knew the answer, but it was useful for articulating it clearly in this README)

What AI got wrong that I caught:
- The validator had `cursor` as required with `.notEmpty()` — wrong, the first page has no cursor. I changed it to `.optional()`
- The original validator enforced `limit >= 50` as a minimum — unnecessarily restrictive, changed to `1–200`
- `err.middleware.ts` referenced an undefined `logger` variable — removed it
- The `productRouter` was exported as a default, but imported as a named export in server — fixed the export
- Category was required in the original service, making it impossible to browse all products at once

I understand every line of the backend. The frontend I can explain at a high level but would need a minute to walk through the cursor history stack implementation.
