"use client";

import { updateInquiry } from "@/app/admin/actions";
import type { Inquiry } from "@/db/schema";
import { INQUIRY_LIMITS, PHONE_PATTERN } from "@/lib/inquiryValidation";
import { COUNTRY_CODES, DEFAULT_COUNTRY_ISO } from "../countryCodes";
import {
  FieldError,
  Label,
  errorBannerClass,
  fieldClass,
  formCardClass,
  inputClass,
  primaryButtonClass,
} from "../formParts";
import { useInquiryForm } from "../useInquiryForm";

export default function InquiryEditForm({ inquiry }: { inquiry: Inquiry }) {
  const { state, isPending, errors, invalid, handleSubmit } =
    useInquiryForm(updateInquiry);

  return (
    <form onSubmit={handleSubmit} aria-busy={isPending} className={formCardClass}>
      <input type="hidden" name="id" value={inquiry.id} />

      {state.message && (
        <div
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? errorBannerClass
              : "rounded-lg border border-brand-green/30 bg-brand-green/10 px-4 py-3 text-[15px] font-medium text-brand-green-hover"
          }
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
            required
            maxLength={INQUIRY_LIMITS.name}
            defaultValue={inquiry.name}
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
            required
            maxLength={INQUIRY_LIMITS.email}
            defaultValue={inquiry.email}
            className={inputClass}
            {...invalid("email")}
          />
          <FieldError id="email-error" message={errors.email} />
        </div>
      </div>

      <div>
        <Label htmlFor="phone" en="Phone" ko="전화번호" />
        <div className="flex gap-2">
          <select
            id="phoneCountry"
            name="phoneCountry"
            aria-label="Country code / 국가번호"
            defaultValue={inquiry.phoneCountry ?? DEFAULT_COUNTRY_ISO}
            className={`${fieldClass} w-44 shrink-0 cursor-pointer`}
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.iso} value={c.iso}>
                {c.iso} {c.dialCode} · {c.name}
              </option>
            ))}
          </select>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            pattern={PHONE_PATTERN}
            title="Numbers only, without country code / 국가번호를 제외한 숫자만 입력해 주세요."
            defaultValue={inquiry.phone ?? ""}
            className={`${inputClass} min-w-0 flex-1`}
            {...invalid("phone")}
          />
        </div>
        {errors.phone ? (
          <FieldError id="phone-error" message={errors.phone} />
        ) : (
          <p className="mt-2 text-[13px] text-brand-muted">
            Leave blank to remove the phone number. / 비워 두면 전화번호가
            삭제됩니다.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="message" en="Message" ko="문의 내용" required />
        <textarea
          id="message"
          name="message"
          required
          maxLength={INQUIRY_LIMITS.message}
          rows={10}
          defaultValue={inquiry.message}
          className={`${inputClass} resize-y`}
          {...invalid("message")}
        />
        <FieldError id="message-error" message={errors.message} />
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? "Saving… / 저장 중…" : "Save changes / 저장"}
        </button>
      </div>
    </form>
  );
}
