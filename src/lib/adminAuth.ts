import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";

// 관리자 페이지(/admin)용 Basic Auth.
// ADMIN_USER, ADMIN_PASSWORD가 설정되지 않으면 아무도 들어올 수 없다.

function sameText(a: string, b: string): boolean {
  // 길이가 달라도 비교 시간이 같도록 해시끼리 비교한다.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Authorization 헤더가 관리자 계정과 맞는지 확인한다. */
export function isAdminAuthorization(header: string | null): boolean {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (!user || !password || !header?.startsWith("Basic ")) return false;

  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;

  // 두 값을 모두 비교해 어느 쪽이 틀렸는지 시간으로 드러나지 않게 한다.
  const userOk = sameText(decoded.slice(0, sep), user);
  const passwordOk = sameText(decoded.slice(sep + 1), password);
  return userOk && passwordOk;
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
