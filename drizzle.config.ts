import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Next.js와 같은 방식으로 .env 파일을 읽는다.
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
