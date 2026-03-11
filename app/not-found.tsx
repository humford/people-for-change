import Link from "next/link";

export default function NotFound() {
  return (
    <section className="panel empty-state">
      <p className="eyebrow">Missing proposal</p>
      <h1 className="section-title">That page is gone or never existed.</h1>
      <p>Head back to the main board and pick another idea to inspect.</p>
      <Link href="/" className="button">
        Back to home
      </Link>
    </section>
  );
}
