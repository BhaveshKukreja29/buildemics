import { NextResponse, type NextRequest } from "next/server";

// Quick redirect for logged-out visitors. The backend still checks the session on every call.
export function proxy(request: NextRequest) {
  if (!request.cookies.get("bm_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
}

export const config = { matcher: ["/dashboard/:path*", "/settings/:path*", "/admin/:path*"] };
