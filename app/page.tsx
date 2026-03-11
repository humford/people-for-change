import Link from "next/link";
import { cookies } from "next/headers";

import styles from "@/app/page.module.css";
import { ProposalCard } from "@/components/ProposalCard";
import { db } from "@/db/client";
import { listProposals, getMetaPayload } from "@/db/queries";
import { COOKIE_NAME } from "@/lib/cookies";
import { categories } from "@/lib/categories";
import { getCountdownParts } from "@/lib/time";
import { listProposalParamsSchema } from "@/lib/validation";

function readSingle(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type HomePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const query = (await searchParams) ?? {};
  const parsed = listProposalParamsSchema.safeParse({
    sort: readSingle(query.sort),
    category: readSingle(query.category),
    search: readSingle(query.search)
  });

  const params = parsed.success
    ? parsed.data
    : {
        sort: "votes" as const,
        category: undefined,
        search: undefined
      };

  const visitorId = (await cookies()).get(COOKIE_NAME)?.value ?? null;
  const proposals = listProposals(db, params, visitorId);
  const meta = getMetaPayload(db);
  const countdown = getCountdownParts(meta.contestEndAt);

  return (
    <div className="stack">
      <section className={`panel ${styles.hero}`}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className="eyebrow">California ideas, built in public</p>
            <h1 className={styles.title}>Propose it. Argue it. Vote it forward.</h1>
            <p className={styles.lede}>
              This is a scrappy public board for California ballot initiative concepts. Bring your best idea, riff in
              the comments, and push the strongest one to the top before the 30-day clock runs out.
            </p>
            <div className="meta-row">
              <Link className="button gold" href="/submit">
                Submit a proposal
              </Link>
              <Link className="button secondary" href="/about">
                How it works
              </Link>
            </div>
          </div>

          <aside className={`panel ${styles.countdown}`}>
            <p className="eyebrow" style={{ color: "rgba(255,255,255,0.75)" }}>
              Countdown
            </p>
            <h2 className="section-title" style={{ color: "#fff" }}>
              {countdown.hasEnded ? "Winner locked" : "Time until the winner is crowned"}
            </h2>
            <div className={styles.countdownNumbers}>
              <div>
                <strong>{countdown.days}</strong>
                <span>days</span>
              </div>
              <div>
                <strong>{countdown.hours}</strong>
                <span>hours</span>
              </div>
              <div>
                <strong>{countdown.minutes}</strong>
                <span>minutes</span>
              </div>
            </div>
            <div className="meta-row" style={{ color: "rgba(255,255,255,0.75)" }}>
              <span>{meta.totalProposals} proposals</span>
              <span>{meta.totalVotes} votes cast</span>
            </div>
          </aside>
        </div>
      </section>

      <section className={`panel ${styles.toolbar}`}>
        <div className={styles.toolbarRow}>
          {[
            ["votes", "Top voted"],
            ["newest", "Newest"],
            ["comments", "Most commented"]
          ].map(([value, label]) => {
            const href = `/?sort=${value}${params.category ? `&category=${encodeURIComponent(params.category)}` : ""}${
              params.search ? `&search=${encodeURIComponent(params.search)}` : ""
            }`;

            return (
              <Link
                key={value}
                href={href}
                className={`${styles.sortLink} ${params.sort === value ? styles.sortLinkActive : ""}`.trim()}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <form className={styles.toolbarRow}>
          <input className="field" type="search" name="search" defaultValue={params.search} placeholder="Search ideas" />
          <select className="select" name="category" defaultValue={params.category ?? ""}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input type="hidden" name="sort" value={params.sort} />
          <button className="button" type="submit">
            Apply
          </button>
        </form>
      </section>

      <section className={styles.list}>
        {proposals.length ? (
          proposals.map((proposal) => <ProposalCard key={proposal.id} proposal={proposal} />)
        ) : (
          <div className="panel empty-state">No proposals matched that search.</div>
        )}
      </section>
    </div>
  );
}
