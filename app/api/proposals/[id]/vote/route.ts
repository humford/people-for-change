import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { removeVote, toggleVote } from "@/db/queries";
import { attachVisitorCookie, getOrCreateVisitorId } from "@/lib/cookies";

async function parseProposalId(params: Promise<{ id: string }>) {
  const { id } = await params;
  return Number(id);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const proposalId = await parseProposalId(params);
  if (!Number.isInteger(proposalId)) {
    return NextResponse.json({ error: "Invalid proposal id." }, { status: 400 });
  }

  const { visitorId } = getOrCreateVisitorId(request);
  const result = toggleVote(db, proposalId, visitorId);
  if (!result) {
    const response = NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    return attachVisitorCookie(response, request, visitorId);
  }

  const response = NextResponse.json(result);
  return attachVisitorCookie(response, request, visitorId);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const proposalId = await parseProposalId(params);
  if (!Number.isInteger(proposalId)) {
    return NextResponse.json({ error: "Invalid proposal id." }, { status: 400 });
  }

  const { visitorId } = getOrCreateVisitorId(request);
  const result = removeVote(db, proposalId, visitorId);
  if (!result) {
    const response = NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    return attachVisitorCookie(response, request, visitorId);
  }

  const response = NextResponse.json(result);
  return attachVisitorCookie(response, request, visitorId);
}
