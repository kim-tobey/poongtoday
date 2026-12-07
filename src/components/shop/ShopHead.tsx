"use client";

import Link from "@/components/ui/AppLink";
import { detailStyles as ds } from "@/components/detail/parts";
import f from "@/components/member/form.module.css";
import { fmt } from "@/lib/format";
import s from "./shop.module.css";

/* 미니게임은 기획서대로 GNB 의 따로 메뉴 — 상점 탭에 넣지 않는다 */
const TABS: { href: string; label: string; badge?: string }[] = [
  { href: "/shop", label: "포인트 획득하기" },
  { href: "/shop/store", label: "포인트 사용하기" },
];

/** 포인트 상점 머리: 제목 · 내 포인트 · 하위 탭(주소 이동) */
export function ShopHead({ current, held }: { current: "/shop" | "/shop/store"; held: number }) {
  return (
    <>
      <div className={f.pageHead}>
        <div>
          <p className={s.eyebrow}>PLAY. EARN. ENJOY.</p>
          <h1 className={`ds-h5 ${f.pageTitle}`}>포인트 상점</h1>
          <p className={f.pageDesc}>라이브를 즐기는 활동이, 더 즐거운 혜택으로.</p>
        </div>
        <div className={s.wallet} aria-live="polite">
          <span className={s.walletLabel}>사용 가능한 포인트</span>
          <strong className={s.walletValue}>
            {fmt(held)}
            <small>P</small>
          </strong>
        </div>
      </div>
      <nav className={ds.tabBar} aria-label="포인트 상점 메뉴">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={t.href === current ? `${ds.tab} ${ds.tabOn}` : ds.tab}
            aria-current={t.href === current ? "page" : undefined}
          >
            {t.label}
            {t.badge ? <span className={s.beta}>{t.badge}</span> : null}
          </Link>
        ))}
      </nav>
    </>
  );
}
