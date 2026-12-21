"use server";

import { db } from "@/db";
import { inquiries } from "@/db/schema";
import {
  validateInquiry,
  type InquiryFormState,
} from "@/lib/inquiryValidation";

export async function submitInquiry(
  _prevState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const result = validateInquiry(formData);
  if (!result.ok) return result.state;

  try {
    await db.insert(inquiries).values(result.values);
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
