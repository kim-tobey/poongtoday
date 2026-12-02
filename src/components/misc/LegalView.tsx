import type { ReactNode } from "react";
import { LEGAL_DATES, type LegalBlock, type LegalDoc, type LegalKey } from "@/data/legal";
import { LinkTabs, PageHead } from "./parts";
import styles from "./misc.module.css";

const TABS: { key: LegalKey; href: string; label: string; desc: string }[] = [
  { key: "terms", href: "/terms", label: "이용약관", desc: "서비스 이용에 관한 권리와 의무를 안내해요." },
  { key: "privacy", href: "/privacy", label: "개인정보처리방침", desc: "수집 항목과 이용 목적, 보유 기간, 이용자의 권리를 안내해요." },
  { key: "policy", href: "/policy", label: "운영정책", desc: "커뮤니티 운영과 청소년 보호 기준을 안내해요." },
];

/** 본문 글 — 원본의 "[검토 필요 …]" 표시는 기획용 메모라 화면에 보여 주지 않는다 (2026-12-02 사용자 요청) */
function Text({ children }: { children: string }) {
  const clean = children
    .replace(/\s*\[검토 필요[^\]]*\]/g, "")
    .trim();
  return <>{clean}</>;
}

function Block({ block, id }: { block: LegalBlock; id?: string }): ReactNode {
  switch (block[0]) {
    case "h":
      return (
        <h4 id={id} className={styles.article}>
          {block[1]}
        </h4>
      );
    case "p":
      return (
        <p>
          <Text>{block[1]}</Text>
        </p>
      );
    case "li":
      return (
        <ol>
          {block[1].map((t, i) => (
            <li key={i}>
              <Text>{t}</Text>
            </li>
          ))}
        </ol>
      );
    case "tbl":
      return (
        <div className={styles.tableScroll}>
          <table className={styles.docTable}>
            <thead>
              <tr>
                {block[1].head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block[1].rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <Text>{c}</Text>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "box":
      return (
        <div className={styles.box}>
          <b>{block[1]}</b>
          <p>
            <Text>{block[2]}</Text>
          </p>
        </div>
      );
  }
}

/** 이용약관 · 개인정보처리방침 · 운영정책 — 목차 + 조항 */
export default function LegalView({ kind, doc }: { kind: LegalKey; doc: LegalDoc }) {
  const tab = TABS.find((t) => t.key === kind)!;
  const toc: { id: string; title: string }[] = [];
  doc.full.forEach((b) => {
    if (b[0] === "h") toc.push({ id: `art-${toc.length + 1}`, title: b[1] });
  });
  let n = 0;

  return (
    <>
      <LinkTabs label="약관 · 정책" current={tab.href} items={TABS.map((t) => ({ href: t.href, label: t.label }))} />
      <PageHead eyebrow="LEGAL" title={tab.label} desc={tab.desc} />

      <div className={styles.legalWrap}>
        <nav className={`${styles.card} ${styles.toc}`} aria-label="목차">
          <h2>
            목차 <small>{toc.length}개 조항</small>
          </h2>
          <ol>
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <article className={`${styles.card} ${styles.doc}`} aria-label={`${tab.label} 본문`}>
          <header className={styles.docHead}>
            <h2 className="ds-h6">{doc.doc}</h2>
            <label className={styles.docDate}>
              시행일
              <span className={styles.docDateBox}>
                <select defaultValue={LEGAL_DATES[0]}>
                  {LEGAL_DATES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          </header>
          <section className={styles.docSection}>
            <h3>{doc.sumTitle}</h3>
            {doc.summary.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </section>
          <section className={styles.docSection}>
            <h3>전문</h3>
            {doc.full.map((b, i) => (
              <Block key={i} block={b} id={b[0] === "h" ? `art-${++n}` : undefined} />
            ))}
          </section>
        </article>
      </div>
    </>
  );
}
