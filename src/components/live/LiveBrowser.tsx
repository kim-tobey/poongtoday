"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui";
import type { LiveItem } from "@/data/home";
import LiveCard from "./LiveCard";
import styles from "./live.module.css";

type Tab = "all" | "soop" | "funnation";

const TABS = [
  { value: "all", label: "전체" },
  { value: "soop", label: "SOOP" },
  { value: "funnation", label: "펀네이션" },
] as const;

/** /live — 플랫폼 탭 + 라이브 카드 격자 */
export default function LiveBrowser({ soop, funnation }: { soop: LiveItem[]; funnation: LiveItem[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const items = tab === "soop" ? soop : tab === "funnation" ? funnation : [...soop, ...funnation];

  return (
    <>
      <div className={styles.browserBar}>
        <Segmented options={TABS} value={tab} onChange={setTab} label="플랫폼" />
      </div>
      <ul className={styles.grid} aria-label="라이브 방송 목록">
        {items.map((item) => (
          <li key={item.id}>
            <LiveCard item={item} headingLevel={2} />
          </li>
        ))}
      </ul>
    </>
  );
}
