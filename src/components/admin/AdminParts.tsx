// 관리자 페이지들이 함께 쓰는 제목과 로딩 표시.

export function AdminHeading({ en, ko }: { en: string; ko: string }) {
  return (
    <h1 className="text-[26px] font-extrabold tracking-[-0.01em] text-brand-ink">
      {en}
      <span className="ml-2 text-brand-body/70">{ko}</span>
    </h1>
  );
}

export function AdminLoading() {
  return <p className="mt-8 text-brand-muted">Loading… / 불러오는 중…</p>;
}
