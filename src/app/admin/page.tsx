import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminHeading, AdminLoading } from "@/components/admin/AdminParts";
import { fieldClass } from "@/components/formParts";
import { formatDate, formatPhone } from "@/lib/formatInquiry";
import { listInquiries } from "./data";

export default function AdminInquiriesPage({
  searchParams,
}: PageProps<"/admin">) {
  return (
    <>
      <AdminHeading en="Inquiries" ko="문의 목록" />
      {/* 검색어와 페이지는 요청 시점에 정해지므로 Suspense 안에서 읽는다. */}
      <Suspense fallback={<AdminLoading />}>
        <InquiryList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function listHref(q: string, page: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

/** 이동할 수 없으면 흐린 글자로, 있으면 링크로 보여준다. */
function PageLink({ href, children }: { href: string | null; children: ReactNode }) {
  return href ? (
    <Link href={href} className="text-brand-navy hover:underline">
      {children}
    </Link>
  ) : (
    <span className="text-brand-muted">{children}</span>
  );
}

async function InquiryList({
  searchParams,
}: Pick<PageProps<"/admin">, "searchParams">) {
  const params = await searchParams;
  const q = firstParam(params.q).slice(0, 200);
  // 터무니없이 큰 페이지 번호는 OFFSET이 넘치지 않게 잘라 둔다.
  const requestedPage = Math.min(
    100_000,
    Math.max(1, Number.parseInt(firstParam(params.page), 10) || 1),
  );

  const { rows, total, page, pageCount } = await listInquiries(q, requestedPage);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <form action="/admin" className="flex w-full max-w-md gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Search / 검색"
            placeholder="Name, email, phone, message / 이름, 이메일, 전화, 내용"
            className={`${fieldClass} min-w-0 flex-1 py-2.5`}
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-brand-navy px-5 text-[15px] font-bold text-white hover:bg-brand-navy-900"
          >
            Search / 검색
          </button>
        </form>
        <p className="text-[14px] text-brand-body">
          {total.toLocaleString("en-US")} total / 총 {total.toLocaleString("ko-KR")}건
          {q && (
            <Link
              href="/admin"
              className="ml-3 font-semibold text-brand-green hover:text-brand-green-hover"
            >
              Clear / 검색 해제
            </Link>
          )}
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-brand-line bg-white px-6 py-14 text-center text-brand-body">
          {q
            ? "No inquiries match your search. / 검색 결과가 없습니다."
            : "No inquiries yet. / 접수된 문의가 없습니다."}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-brand-line bg-white">
          <table className="w-full min-w-[760px] text-left text-[14.5px]">
            <thead className="border-b border-brand-line bg-brand-surface text-[13px] font-bold text-brand-body">
              <tr>
                <th className="px-5 py-3">Received / 접수일시</th>
                <th className="px-5 py-3">Name / 이름</th>
                <th className="px-5 py-3">Email / 이메일</th>
                <th className="px-5 py-3">Phone / 전화번호</th>
                <th className="px-5 py-3">Message / 내용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {rows.map((inquiry) => (
                <tr key={inquiry.id} className="align-top hover:bg-brand-tag/40">
                  <td className="whitespace-nowrap px-5 py-4 text-brand-body">
                    {formatDate(inquiry.createdAt)}
                  </td>
                  <td className="px-5 py-4 font-bold text-brand-ink">
                    <Link
                      href={`/admin/${inquiry.id}`}
                      className="hover:text-brand-green hover:underline"
                    >
                      {inquiry.name}
                    </Link>
                  </td>
                  <td className="px-5 py-4 break-all text-brand-body">
                    {inquiry.email}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-brand-body">
                    {formatPhone(inquiry) ?? (
                      <span className="text-brand-muted">—</span>
                    )}
                  </td>
                  <td className="max-w-sm px-5 py-4 text-brand-body">
                    <Link href={`/admin/${inquiry.id}`} className="line-clamp-2">
                      {inquiry.message}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <nav
          aria-label="Pagination / 페이지"
          className="mt-6 flex items-center justify-center gap-4 text-[15px] font-semibold"
        >
          <PageLink href={page > 1 ? listHref(q, page - 1) : null}>
            ← Prev / 이전
          </PageLink>
          <span className="text-brand-body">
            {page} / {pageCount}
          </span>
          <PageLink href={page < pageCount ? listHref(q, page + 1) : null}>
            Next / 다음 →
          </PageLink>
        </nav>
      )}
    </>
  );
}
