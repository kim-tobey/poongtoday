import Link from "@/components/ui/AppLink";
import { EmptyState, Icon, PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import { INQUIRY_TYPES, SUPPORT_LINKS, type MyInquiry } from "@/data/support";
import { TYPE_ICON } from "./typeIcon";
import SupportNav from "./SupportNav";
import styles from "./support.module.css";

/** 고객센터 — 바로가기 · 문의 6종 · 내 문의 내역 */
export default function SupportHome({ inquiries }: { inquiries: MyInquiry[] }) {
  return (
    <>
      <SupportNav current="/support" />
      <PageHead eyebrow="SUPPORT" title="고객센터" desc="서비스 이용 중 궁금한 점이나 불편한 점을 알려 주세요." />

      <nav className={styles.quick} aria-label="바로가기">
        {SUPPORT_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={styles.quickCard}>
            <b>{l.label}</b>
            <span>{l.desc}</span>
            <Icon name="chevron" />
          </Link>
        ))}
      </nav>

      <section className={styles.section} aria-labelledby="inq-types">
        <div className={styles.sectionHead}>
          <h2 id="inq-types" className="ds-h6">
            문의하기
          </h2>
          <p>유형을 골라 문의를 남겨요.</p>
        </div>
        <ul className={styles.types}>
          {INQUIRY_TYPES.map((t) => (
            <li key={t.key} style={{ listStyle: "none", minWidth: 0 }}>
              <Link href={`/support/inquiry?type=${t.key}`} className={styles.type}>
                <span className={styles.typeIcon}>
                  <Icon name={TYPE_ICON[t.key]} />
                </span>
                <span className={styles.typeText}>
                  <b>{t.label}</b>
                  <small>{t.desc}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="my-inq">
        <div className={styles.sectionHead}>
          <h2 id="my-inq" className="ds-h6">
            내 문의 내역
          </h2>
          <p>{inquiries.length}건 · 영업일 기준 7일 이내에 이메일로 답변드려요.</p>
        </div>
        {inquiries.length ? (
          <ul className={ms.list}>
            {inquiries.map((q) => (
              <li key={q.no}>
                <div className={styles.inqRow}>
                  <span className={ms.kindTag}>{INQUIRY_TYPES.find((t) => t.key === q.type)?.label}</span>
                  <span className={styles.inqTitle}>
                    {q.title}
                    <small>
                      {q.no} · {q.date}
                    </small>
                  </span>
                  <span className={`${styles.state} ${q.status === "answered" ? styles.stateAnswered : styles.stateReceived}`}>
                    {q.status === "answered" ? "답변 완료" : "접수됨"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<Icon name="mail" />} title="아직 남긴 문의가 없어요" />
        )}
      </section>
    </>
  );
}
