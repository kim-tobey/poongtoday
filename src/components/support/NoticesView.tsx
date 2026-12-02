"use client";

import { useState } from "react";
import { Icon, PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import type { Notice } from "@/data/support";
import SupportNav from "./SupportNav";
import styles from "./support.module.css";

/** 공지사항 — 목록에서 눌러 펼쳐 본다 (첫 글은 펼친 채로) */
export default function NoticesView({ notices }: { notices: Notice[] }) {
  const [open, setOpen] = useState<string | null>(notices[0]?.id ?? null);

  return (
    <>
      <SupportNav current="/support/notices" />
      <PageHead eyebrow="NOTICE" title="공지사항" desc="서비스 소식과 안내를 모았어요." meta={`총 ${notices.length}건`} />

      <ul className={ms.list}>
        {notices.map((n) => {
          const on = open === n.id;
          return (
            <li key={n.id} className={styles.notice}>
              <button type="button" className={styles.noticeBtn} aria-expanded={on} aria-controls={`notice-${n.id}`} onClick={() => setOpen(on ? null : n.id)}>
                <span className={n.pinned ? styles.pin : `${styles.pin} ${styles.pinNone}`}>{n.pinned ? "고정" : ""}</span>
                <span className={styles.noticeTitle}>{n.title}</span>
                <time className={styles.noticeDate}>{n.date}</time>
                <Icon name="chevron" className={styles.chev} />
              </button>
              {on ? (
                <div id={`notice-${n.id}`} className={styles.noticeBody}>
                  <p className={styles.noticeMeta}>
                    작성일 {n.date}
                    {n.edited ? ` · 수정일 ${n.edited}` : ""} · 운영팀
                  </p>
                  {n.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className={ms.note} style={{ marginTop: 12 }}>
        예시 안내문이에요. 실제 공지와 문구가 다를 수 있어요.
      </p>
    </>
  );
}
