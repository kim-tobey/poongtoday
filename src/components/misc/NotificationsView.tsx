"use client";

import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { DetailTabs } from "@/components/detail/parts";
import { relTime } from "@/data/community";
import { NOTI_KEEP, NOTI_TYPE_LABEL, type Notification, type NotiType } from "@/data/notifications";
import { EmptyState, Icon, PageHead, useToast } from "./parts";
import styles from "./misc.module.css";

type Tab = "all" | "unread";
type TypeFilter = "all" | NotiType;

const TYPE_FILTERS: TypeFilter[] = ["all", "comment", "like", "point", "grade", "hot", "notice", "blind"];

/** 알림 — 전체 · 안 읽음, 유형 거르기, 모두 읽음 · 지우기 (화면 안 상태만) */
export default function NotificationsView({ initial }: { initial: Notification[] }) {
  const [list, setList] = useState(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const { toast, show } = useToast();

  const unread = list.filter((n) => !n.read).length;
  const shown = list.filter((n) => (tab === "all" || !n.read) && (type === "all" || n.type === type));

  const readAll = () => {
    setList((l) => l.map((n) => ({ ...n, read: true })));
    show("알림을 모두 읽음으로 표시했어요");
  };
  const readOne = (id: string) => setList((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const remove = (id: string) => {
    setList((l) => l.filter((n) => n.id !== id));
    show("알림을 지웠어요");
  };

  return (
    <>
      <PageHead
        eyebrow="NOTIFICATIONS"
        title="알림"
        desc="댓글 · 추천 · 포인트 · 등급 · 인기글 · 운영 조치 소식을 모아 봐요."
        meta={`최근 ${NOTI_KEEP.days}일, 최대 ${NOTI_KEEP.max}건까지 보관해요.`}
      />

      <DetailTabs
        label="알림 보기"
        tab={tab}
        onTab={setTab}
        tabs={[
          { key: "all", label: `전체 ${list.length}` },
          { key: "unread", label: `안 읽음 ${unread}` },
        ]}
      >
        <div>
          <div className={styles.notiBar}>
            <p className={styles.resultCount}>
              읽지 않은 알림 <b>{unread}</b>개
            </p>
            <button type="button" className={`${styles.btn} ${styles.btnSm}`} onClick={readAll} disabled={unread === 0}>
              <Icon name="check" />
              모두 읽음
            </button>
          </div>

          <div className={styles.notiFilters} role="radiogroup" aria-label="알림 유형">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={type === t}
                className={type === t ? `${styles.chip} ${styles.chipOn}` : styles.chip}
                onClick={() => setType(t)}
              >
                {t === "all" ? "모든 유형" : NOTI_TYPE_LABEL[t]}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <EmptyState icon={<Icon name="bell" />} title={tab === "unread" ? "새 알림이 없어요" : "알림이 없어요"} desc="새 소식이 생기면 여기에 알려 드릴게요." />
          ) : (
            <ul className={styles.list}>
              {shown.map((n) => (
                <li key={n.id}>
                  <div className={`${styles.notiItem} ${n.read ? "" : styles.notiUnread}`}>
                    <Link href={n.href} className={styles.notiLink} onClick={() => readOne(n.id)}>
                      <span className={`${styles.notiTag} ${styles[`t_${n.type}`]}`}>{NOTI_TYPE_LABEL[n.type]}</span>
                      <span className={styles.notiText}>
                        {n.read ? null : (
                          <>
                            <span className={styles.dot} aria-hidden="true" />
                            <span className="sr-only">읽지 않음. </span>
                          </>
                        )}
                        {n.text}
                      </span>
                      <time className={styles.notiTime}>{relTime(n.minutes)}</time>
                    </Link>
                    <button type="button" className={styles.notiDel} onClick={() => remove(n.id)} aria-label="알림 지우기">
                      <Icon name="close" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DetailTabs>
      {toast}
    </>
  );
}
