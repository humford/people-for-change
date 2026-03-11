import styles from "@/app/about/page.module.css";

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <section className={`panel ${styles.panelBlock}`}>
        <p className="eyebrow">About the project</p>
        <h1 className="section-title">A public workshop for California ballot ideas</h1>
        <p>
          People for Change is a lightweight experiment: proposals go up, the group debates them in public, and the
          most popular idea at the end of a 30-day window earns the crown and a real push forward.
        </p>
      </section>

      <section className={`panel ${styles.panelBlock}`}>
        <p className="eyebrow">Ground rules</p>
        <ol className={styles.rules}>
          <li>Anyone can submit an idea. Accounts are intentionally out of scope for this first version.</li>
          <li>Voting is anonymous and cookie-based. It is anti-spam, not election-grade identity verification.</li>
          <li>Comments are one reply deep to keep threads readable on mobile.</li>
          <li>Once the countdown ends, the winner stays locked even if people keep voting afterward.</li>
        </ol>
      </section>

      <section className={`panel ${styles.panelBlock}`}>
        <p className="eyebrow">Behind it</p>
        <p>
          This page is meant to be a shareable home for the group chat’s policy ideas. Add the real community link or
          organizer contact here before launch.
        </p>
      </section>
    </div>
  );
}
