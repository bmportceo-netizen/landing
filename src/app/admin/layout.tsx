import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Inquiries Admin / 문의 관리",
  // 관리자 페이지는 검색엔진에 노출하지 않는다.
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col bg-brand-surface font-sans">
      <header className="bg-brand-navy-900 text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/admin" className="text-[17px] font-extrabold">
            Inquiries Admin
            <span className="ml-2 font-semibold text-white/60">문의 관리</span>
          </Link>
          <Link
            href="/"
            className="text-[14px] font-semibold text-white/70 hover:text-white"
          >
            View site / 사이트 보기 →
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
