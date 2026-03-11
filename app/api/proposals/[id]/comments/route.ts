import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { addComment } from "@/db/queries";
import { attachVisitorCookie, getOrCreateVisitorId } from "@/lib/cookies";
import { commentSchema } from "@/lib/validation";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposalId = Number(id);
  if (!Number.isInteger(proposalId)) {
    return NextResponse.json({ error: "Invalid proposal id." }, { status: 400 });
  }

  const payload = commentSchema.safeParse(await request.json());
  const { visitorId } = getOrCreateVisitorId(request);
  if (!payload.success) {
    const response = NextResponse.json(
      { error: payload.error.issues.map((issue) => issue.message).join(", ") || "Invalid comment." },
      { status: 400 }
    );
    return attachVisitorCookie(response, request, visitorId);
  }

  const result = addComment(db, proposalId, visitorId, payload.data);
  if (!result.ok) {
    const response = NextResponse.json({ error: result.error }, { status: result.status });
    return attachVisitorCookie(response, request, visitorId);
  }

  const response = NextResponse.json(result.comment);
  return attachVisitorCookie(response, request, visitorId);
}
