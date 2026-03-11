import { NextResponse, type NextRequest } from "next/server";

import {
  COOKIE_MAX_AGE_SECONDS,
  COOKIE_NAME,
  createVisitorId,
  getCookieOptions
} from "@/lib/cookies";

export function middleware(request: NextRequest) {
  const hasCookie = request.cookies.has(COOKIE_NAME);
  if (hasCookie) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  response.cookies.set(COOKIE_NAME, createVisitorId(), {
    ...getCookieOptions(),
    maxAge: COOKIE_MAX_AGE_SECONDS
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
