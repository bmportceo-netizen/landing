import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorization } from "@/lib/adminAuth";

// /admin 아래 모든 요청(페이지와 그 경로로 오는 서버 액션 POST)에 Basic Auth를 요구한다.
export function proxy(request: NextRequest) {
  if (isAdminAuthorization(request.headers.get("authorization"))) {
    return NextResponse.next();
  }
  return new NextResponse("Authentication required. / 로그인이 필요합니다.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Inquiries Admin", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export const config = {
  // :path*는 0개 이상의 경로 조각이라 /admin 자체도 포함한다.
  matcher: "/admin/:path*",
};
