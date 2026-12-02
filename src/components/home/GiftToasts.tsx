"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { GiftEvent } from "@/data/home";
import { GIFT_ALERT_DEFAULT, GIFT_ALERT_EVENT, readGiftAlert, type GiftAlertSettings } from "@/lib/giftAlert";
import styles from "./home.module.css";

type Toast = GiftEvent & { id: number };

const FIRST_DELAY = 2500;
const INTERVAL = 7000;

/** "1,190" → 1190 */
const amountOf = (g: GiftEvent) => Number(g.amount.replace(/[^0-9]/g, "")) || 0;

/**
 * 선물 알림 토스트: 주기적으로 오른쪽 아래에 쌓이고, ✕로 닫거나 시간이 지나면 사라진다.
 * 헤더 ⚙ 후원 알림 설정(켜기 · 최소 개수 · 표시 시간 · 한 번에 보이는 수)을 따른다.
 */
export default function GiftToasts({ gifts }: { gifts: GiftEvent[] }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [cfg, setCfg] = useState<GiftAlertSettings>(GIFT_ALERT_DEFAULT);

  useEffect(() => {
    setCfg(readGiftAlert());
    const onChange = (e: Event) => setCfg((e as CustomEvent<GiftAlertSettings>).detail);
    window.addEventListener(GIFT_ALERT_EVENT, onChange);
    return () => window.removeEventListener(GIFT_ALERT_EVENT, onChange);
  }, []);
  const seq = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const list = gifts.filter((g) => amountOf(g) >= cfg.min);
    setToasts([]);
    if (!cfg.on || list.length === 0) return;
    const pending = timers.current;
    const dismissLater = (id: number) => {
      pending.set(
        id,
        setTimeout(() => {
          pending.delete(id);
          setToasts((list) => list.filter((t) => t.id !== id));
        }, cfg.sec * 1000),
      );
    };
    const push = () => {
      const id = ++seq.current;
      const gift = list[(id - 1) % list.length];
      setToasts((cur) => [...cur, { ...gift, id }].slice(-cfg.max));
      dismissLater(id);
    };
    const first = setTimeout(push, FIRST_DELAY);
    const loop = setInterval(push, INTERVAL);
    return () => {
      clearTimeout(first);
      clearInterval(loop);
      pending.forEach((t) => clearTimeout(t));
      pending.clear();
    };
  }, [gifts, cfg]);

  const dismiss = (id: number) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setToasts((list) => list.filter((x) => x.id !== id));
  };

  return (
    <div className={styles.toasts} aria-live="polite" aria-label="선물 알림">
      {toasts.map((g) => (
        <div key={g.id} className={styles.toast} role="status">
          <div className={styles.toastAvatar}>
            <span className={styles.toastPhoto}>
              <Image src={g.avatar} alt="" fill sizes="92px" />
            </span>
            <span className={styles.toastBadge}>
              <Image src="/images/ic-star-balloon.png" alt="" width={14} height={14} />
            </span>
          </div>
          <div className={styles.toastText}>
            <div className={styles.toastName}>{g.name}</div>
            <div className={styles.toastAmount}>
              <span className={styles.toastNum}>{g.amount}</span>
              <span>개 선물!</span>
            </div>
          </div>
          <button type="button" className={styles.toastClose} aria-label={`${g.name} 선물 알림 닫기`} onClick={() => dismiss(g.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
