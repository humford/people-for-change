import { ImageResponse } from "next/og";

import { db } from "@/db/client";
import { getProposalSummaryById } from "@/db/queries";

export const size = {
  width: 1200,
  height: 630
};

export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = getProposalSummaryById(db, Number(id));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, rgb(248, 238, 210) 0%, rgb(254, 249, 240) 58%, rgb(204, 221, 243) 100%)",
          padding: "56px",
          color: "rgb(23, 34, 55)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "92px",
              height: "92px",
              borderRadius: "999px",
              background: "rgb(190, 138, 25)",
              color: "white",
              fontSize: "36px",
              fontWeight: 800
            }}
          >
            CA
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "rgb(12, 47, 94)"
            }}
          >
            People for Change
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              fontSize: "26px",
              letterSpacing: "0.15em",
              fontWeight: 700,
              textTransform: "uppercase",
              color: "rgb(23, 73, 133)"
            }}
          >
            {proposal?.category ?? "California Ballot Proposal"}
          </div>
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.05 }}>
            {proposal?.title ?? "Proposal not found"}
          </div>
        </div>
        <div style={{ display: "flex", gap: "20px", fontSize: "28px", color: "rgb(87, 97, 112)" }}>
          <span>{proposal?.voteCount ?? 0} votes</span>
          <span>{proposal?.commentCount ?? 0} comments</span>
        </div>
      </div>
    ),
    size
  );
}
