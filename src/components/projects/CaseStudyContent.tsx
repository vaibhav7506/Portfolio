import type { Project } from "@/lib/projects";
import styles from "./CaseStudyContent.module.css";

export interface CaseStudyDecision {
  title: string;
  options: string;
  chose: string;
  tradeoff?: string;
}

export interface CaseStudyWriteup {
  centralAngle: string;
  problem: string;
  decisions: CaseStudyDecision[];
  rebuild: string;
}

interface CaseStudyContentProps {
  project: Project;
  study: CaseStudyWriteup;
  id?: string;
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={index} className={styles.inlineCode}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function splitDecisionTitle(title: string, index: number) {
  const match = title.match(/^(Key Decision\s+\d+)\s*[—–-]\s*(.+)$/i);
  if (match) {
    return { eyebrow: match[1], heading: match[2] };
  }
  return {
    eyebrow: `Key Decision ${index + 1}`,
    heading: title,
  };
}

export function CaseStudyContent({
  project,
  study,
  id = "case-study",
}: CaseStudyContentProps) {
  return (
    <div id={id} className={styles.container}>
      {/* Left Column: Core writeup */}
      <div className={styles.main}>
        {/* Problem section */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>The Problem</h2>
          <p className={styles.prose}>{study.problem}</p>
        </section>

        {/* Decisions Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Key Engineering Decisions</h2>
          <div className={styles.decisionList}>
            {study.decisions.map((dec, i) => {
              const { eyebrow, heading } = splitDecisionTitle(dec.title, i);
              return (
                <article key={i} className={styles.decisionCard}>
                  <header className={styles.decisionHeader}>
                    <span className={styles.decisionEyebrow}>{eyebrow}</span>
                    <h3 className={styles.decisionTitle}>{heading}</h3>
                  </header>

                  <dl className={styles.decisionRows}>
                    <div className={styles.decisionRow}>
                      <dt className={styles.labelOptions}>
                        Options Considered
                      </dt>
                      <dd className={styles.valueMuted}>
                        {renderInlineCode(dec.options)}
                      </dd>
                    </div>

                    <div className={styles.decisionRow}>
                      <dt className={styles.labelDecision}>Decision</dt>
                      <dd className={styles.valuePrimary}>
                        {renderInlineCode(dec.chose)}
                      </dd>
                    </div>

                    {dec.tradeoff && (
                      <div
                        className={`${styles.decisionRow} ${styles.decisionRowTradeoff}`}
                      >
                        <dt className={styles.labelTradeoff}>Tradeoff</dt>
                        <dd className={styles.valueMuted}>
                          {renderInlineCode(dec.tradeoff)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </article>
              );
            })}
          </div>
        </section>

        {/* Retrospective section */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>
            Post-Mortem: What I&apos;d Rebuild
          </h2>
          <p className={styles.rebuildCard}>{study.rebuild}</p>
        </section>
      </div>

      {/* Right Column: Spec sheet / Sidebar */}
      <aside
        className={styles.sidebar}
        aria-label="Implementation details and source links"
      >
        {/* Metadata Card */}
        <div className={styles.sideCard}>
          <h3 className={styles.sideHeading}>Implementation Details</h3>
          <dl className={styles.metricsList}>
            {project.metrics.map((metric, i) => (
              <div key={i} className={styles.metricItem}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Stack Card */}
        <div className={styles.sideCard}>
          <h3 className={styles.sideHeading}>Infra Stack</h3>
          <ul className={styles.stackList}>
            {project.techStack.map((tech) => (
              <li key={tech} className={styles.stackTag}>
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* Links Card */}
        <div className={styles.sideCard}>
          <h3 className={styles.sideHeading}>Source Code</h3>
          <div className={styles.linksList}>
            {project.links.live && (
              <a
                href={project.links.live.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryLink}
              >
                <span>Open Live Demo</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryLink}
            >
              <span>GitHub Repo</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
