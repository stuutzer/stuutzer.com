import type { Metadata } from "next";

import viewStyles from "@/app/components/Project/ProjectView.module.css";
import projectStyles from "@/app/components/Project/Project.module.css";
import { capitalizeDescenders } from "@/lib/title";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "I BUILT THIS WEBSITE IN — stuutzer",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <main className={viewStyles.main}>
      <article className={styles.about}>
        <div className={styles.title_wrapper}>
          <h1 className={styles.title}>{capitalizeDescenders("Fuck You for Visiting")}</h1>
        </div>
        <div className={`${projectStyles.description} ${styles.body}`}>
          <p>
            stuutzer is a misspelling of &quot;stutzer&quot;, which is an old word for dandy in german.
            <br />
            But to me, I know stutzer as a designation for cool robots from Advance of Zeta.
          </p>
          <p>stuutzer.com is an archive of creative work.</p>
          <p>&copy; {new Date().getFullYear()} justin tu. Reproduction is Prohibited.</p>
        </div>
      </article>
    </main>
  );
}
