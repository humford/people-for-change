import { NextResponse } from "next/server";

import { db } from "@/db/client";
import { getMetaPayload } from "@/db/queries";

export function GET() {
  return NextResponse.json(getMetaPayload(db));
}
