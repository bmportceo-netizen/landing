import { Resend } from "resend";
import type { NewInquiry } from "@/db/schema";

// 문의가 접수되면 담당자에게 알림 메일을 보낸다. (서버 코드에서만 사용)
// onboarding@resend.dev 발신 주소는 Resend 계정에 등록된 이메일로만 보낼 수 있다.

const FROM = "Inquiry Notification <onboarding@resend.dev>";

type InquiryMail = Pick<
  NewInquiry,
  "name" | "email" | "message" | "phone" | "phoneDialCode"
>;

/** 메일 제목에 줄바꿈이 섞이지 않도록 한 줄로 만든다. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * 알림 메일을 보낸다. 실패해도 예외를 던지지 않고 로그만 남긴다.
 * (문의는 이미 DB에 저장되어 있으므로 메일 실패로 접수를 실패 처리하지 않는다)
 */
export async function sendInquiryNotification(inquiry: InquiryMail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.warn(
      "Inquiry email skipped: RESEND_API_KEY or INQUIRY_NOTIFY_EMAIL is not set.",
    );
    return;
  }

  const phone = inquiry.phone
    ? `${inquiry.phoneDialCode ?? ""} ${inquiry.phone}`.trim()
    : "-";

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to,
      // 답장을 누르면 문의한 사람에게 바로 가도록 한다.
      replyTo: inquiry.email,
      subject: `[문의] ${oneLine(inquiry.name)}`,
      text: [
        "New inquiry / 새 문의가 접수되었습니다.",
        "",
        `Name / 이름: ${inquiry.name}`,
        `Email / 이메일: ${inquiry.email}`,
        `Phone / 전화번호: ${phone}`,
        "",
        "Message / 문의 내용:",
        inquiry.message,
      ].join("\n"),
    });
    if (error) console.error("Failed to send inquiry email", error);
  } catch (error) {
    console.error("Failed to send inquiry email", error);
  }
}
