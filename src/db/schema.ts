import {
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * 문의 폼(src/components/ContactForm.tsx)으로 받은 문의.
 * 컬럼은 폼 필드 이름과 1:1로 맞춘다.
 */
export const inquiries = pgTable("inquiries", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

  // 필수 항목
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),

  // 전화번호 (선택). 국가는 ISO 코드(예: KR), 국가번호는 예: +82,
  // 번호는 국가번호를 뺀 나머지(예: 10-1234-5678).
  phoneCountry: varchar("phone_country", { length: 2 }),
  phoneDialCode: varchar("phone_dial_code", { length: 8 }),
  phone: varchar("phone", { length: 32 }),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
