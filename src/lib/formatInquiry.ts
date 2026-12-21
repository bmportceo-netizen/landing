import type { Inquiry } from "@/db/schema";

// 서버 시간대와 상관없이 한국 시간으로 보여준다.
const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/** "+82 10-1234-5678" 형태. 전화번호가 없으면 null. */
export function formatPhone(inquiry: Inquiry): string | null {
  if (!inquiry.phone) return null;
  return inquiry.phoneDialCode
    ? `${inquiry.phoneDialCode} ${inquiry.phone}`
    : inquiry.phone;
}
