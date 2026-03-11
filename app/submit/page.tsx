import { SubmitProposalForm } from "@/components/SubmitProposalForm";
import styles from "@/app/submit/page.module.css";

export default function SubmitPage() {
  return (
    <div className={styles.page}>
      <section className={`panel ${styles.intro}`}>
        <p className="eyebrow">Submit a proposal</p>
        <h1 className="section-title">Pitch a California ballot idea</h1>
        <p>
          Keep it clear, concrete, and easy to argue for in public. You can post anonymously if you want. One proposal
          per hour per browser keeps the board usable.
        </p>
      </section>
      <SubmitProposalForm />
    </div>
  );
}
