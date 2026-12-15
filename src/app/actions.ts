"use server";

import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { COUNTRY_CODES } from "@/components/countryCodes";

export type InquiryField = "name" | "email" | "phone" | "message";

export type InquiryFormState = {
  status: "idle" | "success" | "error";
  /** 폼 전체에 대한 오류 (영문 / 한글) */
  message?: string;
  /** 항목별 오류 (영문 / 한글) */
  fieldErrors?: Partial<Record<InquiryField, string>>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9 -]{4,20}$/;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitInquiry(
  _prevState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const name = text(formData, "name");
  const email = text(formData, "email");
  const message = text(formData, "message");
  const phone = text(formData, "phone");
  const phoneCountry = text(formData, "phoneCountry");

  // 브라우저 검사는 우회할 수 있으므로 서버에서 다시 검사한다.
  const fieldErrors: InquiryFormState["fieldErrors"] = {};

  if (!name) fieldErrors.name = "Please enter your name. / 이름을 입력해 주세요.";
  else if (name.length > 200)
    fieldErrors.name = "Name is too long. / 이름이 너무 깁니다.";

  if (!email) fieldErrors.email = "Please enter your email. / 이메일을 입력해 주세요.";
  else if (email.length > 320 || !EMAIL_RE.test(email))
    fieldErrors.email =
      "Please enter a valid email. / 올바른 이메일을 입력해 주세요.";

  if (!message)
    fieldErrors.message = "Please enter your message. / 문의 내용을 입력해 주세요.";
  else if (message.length > 5000)
    fieldErrors.message =
      "Message is too long (max 5,000). / 문의 내용은 5,000자 이내로 입력해 주세요.";

  // 국가번호는 클라이언트가 보낸 값 대신 서버 목록에서 찾는다.
  const country = COUNTRY_CODES.find((c) => c.iso === phoneCountry);
  if (phone && (!PHONE_RE.test(phone) || !country))
    fieldErrors.phone =
      "Please enter a valid phone number. / 올바른 전화번호를 입력해 주세요.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please check the highlighted fields. / 입력한 내용을 확인해 주세요.",
      fieldErrors,
    };
  }

  try {
    await db.insert(inquiries).values({
      name,
      email,
      message,
      // 전화번호를 비웠으면 국가 정보도 저장하지 않는다.
      phone: phone || null,
      phoneCountry: phone ? country!.iso : null,
      phoneDialCode: phone ? country!.dialCode : null,
    });
  } catch (error) {
    console.error("Failed to save inquiry", error);
    return {
      status: "error",
      message:
        "Sorry, we couldn't send your inquiry. Please try again later. / 문의를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  return { status: "success" };
}
