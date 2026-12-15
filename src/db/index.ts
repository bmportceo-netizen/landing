import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to .env (see .env.example).");
}

// Disable prefetch as it is not supported for "Transaction" pool mode
const client = postgres(connectionString, { prepare: false });

export const db = drizzle(client, { schema });

// 사용 예 (서버 컴포넌트, 서버 액션, Route Handler 같은 서버 코드에서만):
//   import { db } from "@/db";
//   import { inquiries } from "@/db/schema";
//   await db.insert(inquiries).values({ name, email, message, phoneCountry, phoneDialCode, phone });
//   const latest = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
