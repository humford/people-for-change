import type { NextRequest, NextResponse } from "next/server";

export const COOKIE_NAME = "voter_id";
export const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function createVisitorId() {
  return crypto.randomUUID();
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/"
  };
}

export function getOrCreateVisitorId(request: NextRequest) {
  const existing = request.cookies.get(COOKIE_NAME)?.value;
  if (existing) {
    return {
      visitorId: existing,
      isNew: false
    };
  }

  return {
    visitorId: createVisitorId(),
    isNew: true
  };
}

export function attachVisitorCookie(response: NextResponse, request: NextRequest, visitorId: string) {
  if (request.cookies.get(COOKIE_NAME)?.value) {
    return response;
  }

  response.cookies.set(COOKIE_NAME, visitorId, {
    ...getCookieOptions(),
    maxAge: COOKIE_MAX_AGE_SECONDS
  });
  return response;
}
