"use client";

import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { HEALTH_LABEL, type HealthData, type HealthStatus } from "@/data/support";
import { Icon, PageHead, useToast } from "./parts";
import styles from "./misc.module.css";

const ORDER: HealthStatus[] = ["ok", "maint", "check", "na"];

/** 서비스 상태 — 항목별 정상 / 점검 중 / 미제공, 최근 장애 기록 */
export default function HealthView({ data }: { data: HealthData }) {
  const [items, setItems] = useState(data.items);
  const [checked, setChecked] = useState(data.checkedAt);
  const { toast, show } = useToast();

  const counts = ORDER.map((s) => [s, items.filter((i) => i.status === s).length] as const).filter(([, n]) => n > 0);
  const allOk = items.every((i) => i.status === "ok" || i.status === "na");

  // 서버가 없으므로 "다시 확인"은 확인 중 → 정상 으로만 바꾸고 시각을 "방금"으로 표시한다
  const recheck = () => {
    setItems((l) => l.map((i) => (i.status === "check" ? { ...i, status: "ok" } : i)));
    setChecked("방금");
    show("서비스 상태를 다시 확인했어요");
  };

  return (
    <>
      <PageHead
        eyebrow="STATUS"
        title="서비스 상태"
        desc="지금 서비스가 정상인지 항목별로 확인해요."
        actions={
          <Link href="/support/inquiry?type=bug" className={styles.btn}>
            오류 제보하기
          </Link>
        }
      />

      <div className={styles.healthSum} role="status">
        <b>{allOk ? "모든 서비스가 정상이에요" : "일부 서비스를 점검하고 있어요"}</b>
        <span>
          {counts.map(([s, n]) => `${HEALTH_LABEL[s]} ${n}개`).join(" · ")} · 최근 확인 {checked}
        </span>
        <button type="button" className={`${styles.btn} ${styles.btnSm}`} onClick={recheck}>
          <Icon name="check" />
          다시 확인
        </button>
      </div>

      <ul className={styles.healthGrid} aria-label="서비스별 상태">
        {items.map((s) => (
          <li key={s.name}>
            <article className={styles.healthCard}>
              <div>
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
              </div>
              <span className={`${styles.status} ${styles[`s_${s.status}`]}`}>{HEALTH_LABEL[s.status]}</span>
            </article>
          </li>
        ))}
      </ul>

      <section className={styles.card} aria-labelledby="incident-title">
        <h2 id="incident-title" className={`ds-h6 ${styles.sectionTitle}`}>
          최근 장애 · 점검 기록 <small>최근 30일</small>
        </h2>
        <ol className={styles.incidents}>
          {data.incidents.map((x) => (
            <li key={x.date} className={styles.incident}>
              <time className={styles.incidentDate}>{x.date}</time>
              <div>
                <h3>{x.title}</h3>
                <p>{x.desc}</p>
                <div className={styles.incidentMeta}>
                  {x.target} · 영향 시간 {x.duration}
                </div>
              </div>
              <span className={`${styles.status} ${x.status === "resolved" ? styles.s_ok : styles.s_maint}`}>{x.status === "resolved" ? "해결" : "점검 중"}</span>
            </li>
          ))}
        </ol>
      </section>
      <p className={styles.note} style={{ marginTop: 16 }}>
        화면 확인용 예시예요. 실제 서비스 상태와 무관해요.
      </p>
      {toast}
    </>
  );
}
