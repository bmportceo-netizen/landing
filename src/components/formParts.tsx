import type { ReactNode } from "react";

// 문의 폼과 관리자 수정 폼이 함께 쓰는 입력 요소.
// bmport.com 톤: 흰 카드 + 연한 테두리, 8px 모서리, 남색 포커스

export const fieldClass =
  "rounded-lg border border-brand-input bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-muted outline-none transition hover:border-brand-muted focus:border-brand-navy focus:ring-3 focus:ring-brand-navy/10 aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/10";

export const inputClass = `w-full ${fieldClass}`;

/** 폼을 감싸는 흰 카드 */
export const formCardClass =
  "space-y-6 rounded-2xl border border-brand-line bg-white px-6 py-8 sm:px-10 sm:py-10";

/** 폼 상단의 오류 안내 */
export const errorBannerClass =
  "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700";

/** 녹색 주요 버튼 (제출) */
export const primaryButtonClass =
  "w-full rounded-lg bg-brand-green px-10 py-4 text-base font-bold text-white transition-colors hover:bg-brand-green-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-green/30 disabled:cursor-wait disabled:opacity-70 sm:w-auto";

/** 영문 / 한글 순서의 라벨 */
export function Label({
  htmlFor,
  en,
  ko,
  required,
}: {
  htmlFor: string;
  en: string;
  ko: string;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-[15px] font-bold text-brand-ink"
    >
      {en}
      <span className="font-medium text-brand-muted"> / {ko}</span>
      {required && (
        <span className="text-brand-green" aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </label>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-[13px] font-medium text-red-600">
      {message}
    </p>
  );
}

/** 영문 아래에 한글을 한 줄 더 붙인다. */
export function Bilingual({ en, ko }: { en: ReactNode; ko: ReactNode }) {
  return (
    <>
      {en}
      <span className="mt-1 block text-[0.9em] text-brand-muted">{ko}</span>
    </>
  );
}
