import { count, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { assertAdmin } from "@/lib/adminAuth";

// 관리자용 문의 조회. proxy의 경로 매칭과 상관없이 데이터 옆에서 권한을 확인한다.

export const PAGE_SIZE = 20;

/** ilike 패턴에서 %, _, \ 를 글자 그대로 찾도록 이스케이프한다. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** 검색어(q)에 맞는 문의를 최신순으로 한 페이지 가져온다. 범위를 벗어난 페이지는 마지막 페이지로 맞춘다. */
export async function listInquiries(q: string, requestedPage: number) {
  await assertAdmin();

  const pattern = `%${escapeLike(q)}%`;
  const where = q
    ? or(
        ilike(inquiries.name, pattern),
        ilike(inquiries.email, pattern),
        ilike(inquiries.message, pattern),
        ilike(inquiries.phone, pattern),
      )
    : undefined;

  const selectPage = (page: number) =>
    db
      .select()
      .from(inquiries)
      .where(where)
      .orderBy(desc(inquiries.createdAt), desc(inquiries.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE);

  // 개수와 목록은 서로 기다릴 필요가 없으므로 함께 보낸다.
  const [[{ total }], firstTry] = await Promise.all([
    db.select({ total: count() }).from(inquiries).where(where),
    selectPage(requestedPage),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  // 요청한 페이지가 범위를 벗어났을 때만 한 번 더 읽는다.
  const rows = page === requestedPage ? firstTry : await selectPage(page);

  return { rows, total, page, pageCount };
}

export async function getInquiry(id: number) {
  await assertAdmin();
  const [inquiry] = await db
    .select()
    .from(inquiries)
    .where(eq(inquiries.id, id))
    .limit(1);
  return inquiry ?? null;
}
