"use client";

import {
  startTransition,
  useActionState,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  submitInquiry,
  type InquiryField,
  type InquiryFormState,
} from "@/app/actions";
import { COUNTRY_CODES, DEFAULT_COUNTRY_ISO } from "./countryCodes";

// bmport.com 톤: 흰 카드 + 연한 테두리, 8px 모서리, 남색 포커스, 녹색 주요 버튼
const fieldClass =
  "rounded-lg border border-brand-input bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-muted outline-none transition hover:border-brand-muted focus:border-brand-navy focus:ring-3 focus:ring-brand-navy/10 aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/10";

const inputClass = `w-full ${fieldClass}`;

const initialState: InquiryFormState = { status: "idle" };

/** 영문 / 한글 순서의 라벨 */
function Label({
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

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-[13px] font-medium text-red-600">
      {message}
    </p>
  );
}

function Bilingual({ en, ko }: { en: ReactNode; ko: ReactNode }) {
  return (
    <>
      {en}
      <span className="mt-1 block text-[0.9em] text-brand-muted">{ko}</span>
    </>
  );
}

function SuccessMessage({ onReset }: { onReset: () => void }) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-brand-line bg-white px-8 py-14 text-center"
    >
      <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="h-6 w-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m5 12.5 4.5 4.5L19 7.5"
          />
        </svg>
      </span>
      <h3 className="text-[22px] font-extrabold text-brand-ink">
        Thank you for your inquiry.
      </h3>
      <p className="mt-1 text-lg font-semibold text-brand-body">
        문의가 접수되었습니다.
      </p>
      <p className="mt-4 text-brand-body">
        <Bilingual
          en="We will review it and get back to you shortly."
          ko="확인 후 빠르게 연락드리겠습니다."
        />
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 text-[15px] font-bold text-brand-green hover:text-brand-green-hover"
      >
        Send another inquiry / 새 문의 작성하기 →
      </button>
    </div>
  );
}

function InquiryForm({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(
    submitInquiry,
    initialState,
  );
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO);

  const selectedCountry =
    COUNTRY_CODES.find((c) => c.iso === countryIso) ?? COUNTRY_CODES[0];

  const errors = state.status === "error" ? state.fieldErrors ?? {} : {};
  const invalid = (field: InquiryField) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {};

  // form의 action 속성 대신 onSubmit에서 액션을 부른다.
  // (action 속성을 쓰면 React가 제출 뒤 입력값을 비워서, 검증 오류가 나도 내용이 사라진다)
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  if (state.status === "success") {
    return <SuccessMessage onReset={onReset} />;
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className="space-y-6 rounded-2xl border border-brand-line bg-white px-6 py-8 sm:px-10 sm:py-10"
    >
      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700"
        >
          {state.message}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="name" en="Name" ko="이름" required />
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={200}
            placeholder="John Smith"
            className={inputClass}
            {...invalid("name")}
          />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <div>
          <Label htmlFor="email" en="Email" ko="이메일" required />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={320}
            placeholder="you@company.com"
            className={inputClass}
            {...invalid("email")}
          />
          <FieldError id="email-error" message={errors.email} />
        </div>
      </div>

      <div>
        <Label htmlFor="phone" en="Phone" ko="전화번호" />
        <div className="flex gap-2">
          {/* 닫힌 상태는 "KR +82"처럼 짧게 보이고, 열면 나라 이름 전체가 보이는 네이티브 select */}
          <div
            className={`${fieldClass} relative flex shrink-0 items-center gap-2 focus-within:border-brand-navy focus-within:ring-3 focus-within:ring-brand-navy/10`}
          >
            <span aria-hidden="true" className="whitespace-nowrap font-semibold">
              <span className="text-brand-muted">{selectedCountry.iso}</span>{" "}
              {selectedCountry.dialCode}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 text-brand-muted"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                clipRule="evenodd"
              />
            </svg>
            <select
              id="phoneCountry"
              name="phoneCountry"
              aria-label="Country code / 국가번호"
              autoComplete="tel-country-code"
              value={countryIso}
              onChange={(e) => setCountryIso(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.iso} value={c.iso}>
                  {c.name} ({c.dialCode})
                </option>
              ))}
            </select>
          </div>
          <input
            type="hidden"
            name="phoneDialCode"
            value={selectedCountry.dialCode}
          />
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            pattern="[0-9 \-]{4,20}"
            title="Numbers only, without country code / 국가번호를 제외한 숫자만 입력해 주세요."
            placeholder="10-1234-5678"
            className={`${inputClass} min-w-0 flex-1`}
            {...invalid("phone")}
          />
        </div>
        {errors.phone ? (
          <FieldError id="phone-error" message={errors.phone} />
        ) : (
          <p className="mt-2 text-[13px] text-brand-muted">
            Select your country code and enter the number without it. /
            국가번호를 선택한 뒤 나머지 번호를 입력해 주세요.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="message" en="Message" ko="문의 내용" required />
        <textarea
          id="message"
          name="message"
          required
          maxLength={5000}
          rows={6}
          placeholder="Please tell us about your inquiry. / 문의하실 내용을 자유롭게 작성해 주세요."
          className={`${inputClass} resize-y`}
          {...invalid("message")}
        />
        <FieldError id="message-error" message={errors.message} />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-brand-green px-10 py-4 text-base font-bold text-white transition-colors hover:bg-brand-green-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-green/30 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {isPending ? "Sending… / 보내는 중…" : "Send Inquiry / 문의 보내기"}
        </button>
      </div>
    </form>
  );
}

export default function ContactForm() {
  // "새 문의 작성하기"를 누르면 key를 바꿔 폼과 액션 상태를 처음 상태로 되돌린다.
  const [formKey, setFormKey] = useState(0);
  return (
    <InquiryForm key={formKey} onReset={() => setFormKey((k) => k + 1)} />
  );
}
