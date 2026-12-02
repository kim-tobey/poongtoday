import { PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import type { UpdateNote } from "@/data/support";
import SupportNav from "./SupportNav";
import styles from "./support.module.css";

const KIND = { new: "새 기능", improve: "개선", fix: "수정" } as const;

/** 업데이트 — 버전별 변경 내용 */
export default function UpdatesView({ updates }: { updates: UpdateNote[] }) {
  return (
    <>
      <SupportNav current="/support/updates" />
      <PageHead eyebrow="UPDATES" title="업데이트" desc="새 기능과 개선 내용을 알려 드려요." />
      <ol className={styles.updates}>
        {updates.map((u) => (
          <li key={u.version} className={`${ms.card} ${styles.update}`}>
            <div className={styles.version}>
              {u.version}
              <small>{u.date}</small>
            </div>
            <div>
              <h2>{u.title}</h2>
              <ul className={styles.changes}>
                {u.items.map((it) => (
                  <li key={it.text}>
                    <span className={`${styles.kind} ${styles[`k_${it.kind}`]}`}>{KIND[it.kind]}</span>
                    <span>{it.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <p className={ms.note} style={{ marginTop: 12 }}>
        예시 업데이트 기록이에요.
      </p>
    </>
  );
}
