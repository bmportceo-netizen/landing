"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { assertAdmin } from "@/lib/adminAuth";
import {
  parseInquiryId,
  validateInquiry,
  type InquiryFormState,
} from "@/lib/inquiryValidation";

// 관리자 페이지(/admin)용 서버 액션.
// 서버 액션은 어느 경로로도 호출할 수 있으므로 액션마다 assertAdmin()으로 확인한다.

export async function updateInquiry(
  _prevState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  await assertAdmin();
  const id = parseInquiryId(formData.get("id"));
  if (id === null) {
    return {
      status: "error",
      message: "Invalid inquiry. / 잘못된 문의입니다.",
    };
  }

  const result = validateInquiry(formData);
  if (!result.ok) return result.state;

  try {
    const updated = await db
      .update(inquiries)
      .set(result.values)
      .where(eq(inquiries.id, id))
      .returning({ id: inquiries.id });

    if (updated.length === 0) {
      return {
        status: "error",
        message:
          "This inquiry no longer exists. / 이미 삭제된 문의입니다.",
      };
    }
  } catch (error) {
    console.error("Failed to update inquiry", error);
    return {
      status: "error",
      message:
        "Couldn't save changes. Please try again. / 저장하지 못했습니다. 다시 시도해 주세요.",
    };
  }

  // 목록과 상세 화면이 바뀐 값을 다시 읽도록 한다.
  revalidatePath("/admin", "layout");
  return { status: "success", message: "Saved. / 저장되었습니다." };
}

export async function deleteInquiry(id: number): Promise<{ error: string } | void> {
  await assertAdmin();
  const inquiryId = parseInquiryId(id);
  if (inquiryId === null) {
    return { error: "Invalid inquiry. / 잘못된 문의입니다." };
  }

  try {
    await db.delete(inquiries).where(eq(inquiries.id, inquiryId));
  } catch (error) {
    console.error("Failed to delete inquiry", error);
    return {
      error:
        "Couldn't delete the inquiry. Please try again. / 삭제하지 못했습니다. 다시 시도해 주세요.",
    };
  }

  // redirect는 예외를 던지므로 무효화를 먼저 한다.
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
