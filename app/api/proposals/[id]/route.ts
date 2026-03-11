import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { getProposalDetail } from "@/db/queries";
import { attachVisitorCookie, getOrCreateVisitorId } from "@/lib/cookies";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposalId = Number(id);

  if (!Number.isInteger(proposalId)) {
    return NextResponse.json({ error: "Invalid proposal id." }, { status: 400 });
  }

  const { visitorId } = getOrCreateVisitorId(request);
  const proposal = getProposalDetail(db, proposalId, visitorId);
  if (!proposal) {
    const response = NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    return attachVisitorCookie(response, request, visitorId);
  }

  const response = NextResponse.json(proposal);
  return attachVisitorCookie(response, request, visitorId);
}
