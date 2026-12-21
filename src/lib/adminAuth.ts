import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";

// 관리자 페이지(/admin)용 Basic Auth. 비밀번호만 확인하고 아이디 칸은 보지 않는다.
// ADMIN_PASSWORD가 설정되지 않으면 아무도 들어올 수 없다.

function sameText(a: string, b: string): boolean {
  // 길이가 달라도 비교 시간이 같도록 해시끼리 비교한다.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Authorization 헤더의 비밀번호가 관리자 비밀번호와 맞는지 확인한다. */
export function isAdminAuthorization(header: string | null): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !header?.startsWith("Basic ")) return false;

  // "아이디:비밀번호" 중 첫 콜론 뒤만 비밀번호로 본다. 아이디는 비워도 된다.
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;

  return sameText(decoded.slice(sep + 1), password);
}

/**
 * 서버 액션 안에서 호출한다. 서버 액션은 어느 경로로도 POST할 수 있어
 * proxy만으로는 막을 수 없으므로 액션마다 다시 확인한다.
 */
export async function assertAdmin(): Promise<void> {
  const authorization = (await headers()).get("authorization");
  if (!isAdminAuthorization(authorization)) {
    throw new Error("Unauthorized");
  }
}
