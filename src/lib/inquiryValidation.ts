import { COUNTRY_CODES } from "@/components/countryCodes";
import type { NewInquiry } from "@/db/schema";

// 문의 폼(접수)과 관리자 수정 폼이 함께 쓰는 검증 로직.
// 길이 제한은 src/db/schema.ts의 컬럼 길이와 맞춘다. 두 폼의 maxLength/pattern도 이 값을 쓴다.

export const INQUIRY_LIMITS = { name: 200, email: 320, message: 5000 } as const;

/** 국가번호를 뺀 전화번호. HTML pattern 속성과 서버 검사가 함께 쓴다. */
export const PHONE_PATTERN = "[0-9 \\-]{4,20}";

export type InquiryField = "name" | "email" | "phone" | "message";

type FieldErrors = Partial<Record<InquiryField, string>>;

export type InquiryFormState = {
  status: "idle" | "success" | "error";
  /** 폼 전체에 대한 메시지 (영문 / 한글) */
  message?: string;
  /** 항목별 오류 (영문 / 한글) */
  fieldErrors?: FieldErrors;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = new RegExp(`^${PHONE_PATTERN}$`);

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

type InquiryValues = Pick<
  NewInquiry,
  "name" | "email" | "message" | "phone" | "phoneCountry" | "phoneDialCode"
>;

/**
 * 브라우저 검사는 우회할 수 있으므로 서버에서 모든 값을 다시 검사한다.
 * 실패하면 폼에 그대로 돌려줄 상태를 함께 준다.
 */
export function validateInquiry(
  formData: FormData,
): { ok: true; values: InquiryValues } | { ok: false; state: InquiryFormState } {
  const name = text(formData, "name");
  const email = text(formData, "email");
  const message = text(formData, "message");
  const phone = text(formData, "phone");
  const phoneCountry = text(formData, "phoneCountry");

  const fieldErrors: FieldErrors = {};

  if (!name) fieldErrors.name = "Please enter your name. / 이름을 입력해 주세요.";
  else if (name.length > INQUIRY_LIMITS.name)
    fieldErrors.name = "Name is too long. / 이름이 너무 깁니다.";

  if (!email) fieldErrors.email = "Please enter your email. / 이메일을 입력해 주세요.";
  else if (email.length > INQUIRY_LIMITS.email || !EMAIL_RE.test(email))
    fieldErrors.email =
      "Please enter a valid email. / 올바른 이메일을 입력해 주세요.";

  if (!message)
    fieldErrors.message = "Please enter your message. / 문의 내용을 입력해 주세요.";
  else if (message.length > INQUIRY_LIMITS.message)
    fieldErrors.message =
      "Message is too long (max 5,000). / 문의 내용은 5,000자 이내로 입력해 주세요.";

  // 국가번호는 클라이언트가 보낸 값 대신 서버 목록에서 찾는다.
  const country = COUNTRY_CODES.find((c) => c.iso === phoneCountry);
  if (phone && (!PHONE_RE.test(phone) || !country))
    fieldErrors.phone =
      "Please enter a valid phone number. / 올바른 전화번호를 입력해 주세요.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      state: {
        status: "error",
        message:
          "Please check the highlighted fields. / 입력한 내용을 확인해 주세요.",
        fieldErrors,
      },
    };
  }

  return {
    ok: true,
    values: {
      name,
      email,
      message,
      // 전화번호를 비웠으면 국가 정보도 저장하지 않는다.
      phone: phone || null,
      phoneCountry: phone ? country!.iso : null,
      phoneDialCode: phone ? country!.dialCode : null,
    },
  };
}

/** 문의 id(Postgres integer, 1 이상)로 쓸 수 있는 값이면 숫자로, 아니면 null. */
export function parseInquiryId(value: unknown): number | null {
  const id = typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : value;
  return typeof id === "number" && Number.isInteger(id) && id > 0 && id <= 2147483647
    ? id
    : null;
}
