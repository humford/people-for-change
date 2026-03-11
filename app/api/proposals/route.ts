import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { listProposals, createProposal } from "@/db/queries";
import { attachVisitorCookie, getOrCreateVisitorId } from "@/lib/cookies";
import { listProposalParamsSchema, proposalSchema } from "@/lib/validation";

function readSingle(value: string | string[] | null) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value ?? undefined;
}

export function GET(request: NextRequest) {
  const { visitorId } = getOrCreateVisitorId(request);
  const params = listProposalParamsSchema.safeParse({
    sort: readSingle(request.nextUrl.searchParams.getAll("sort")),
    category: readSingle(request.nextUrl.searchParams.getAll("category")),
    search: readSingle(request.nextUrl.searchParams.getAll("search"))
  });

  const response = NextResponse.json(
    listProposals(
      db,
      params.success
        ? params.data
        : {
            sort: "votes",
            category: undefined,
            search: undefined
          },
      visitorId
    )
  );

  return attachVisitorCookie(response, request, visitorId);
}

export async function POST(request: NextRequest) {
  const { visitorId } = getOrCreateVisitorId(request);
  const payload = proposalSchema.safeParse(await request.json());

  if (!payload.success) {
    const response = NextResponse.json(
      { error: payload.error.issues.map((issue) => issue.message).join(", ") || "Invalid proposal." },
      { status: 400 }
    );
    return attachVisitorCookie(response, request, visitorId);
  }

  const result = createProposal(db, visitorId, payload.data);
  if (!result.ok) {
    const response = NextResponse.json({ error: result.error }, { status: result.status });
    return attachVisitorCookie(response, request, visitorId);
  }

  const response = NextResponse.json({
    id: result.proposal.id,
    proposal: result.proposal
  });
  return attachVisitorCookie(response, request, visitorId);
}
