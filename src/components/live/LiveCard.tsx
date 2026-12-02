import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { Avatar, LiveBadge } from "@/components/ui";
import { ChatIcon, ClockIcon } from "@/components/ui/StatIcons";
import { fmt } from "@/lib/format";
import type { LiveItem } from "@/data/home";
import styles from "./live.module.css";

const PLATFORM_LABEL: Record<LiveItem["platform"], string> = {
  soop: "SOOP",
  funnation: "펀네이션",
};

/**
 * SOOP 방송 썸네일 왼쪽 아래 별풍선 수 (poonggo.com 라이브 카드와 같은 형태):
 * 별풍선 묶음 그림 위에 얹고, 그 아래 굵은 빨간 숫자 + 흰 외곽선.
 */
function BalloonCount({ value }: { value: string }) {
  const num = value.replace(/[^0-9,]/g, "");
  return (
    <span className={styles.balloon} aria-label={`별풍선 ${num}개`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 작은 장식 그림 */}
      <img src="/images/ic-stat-cum.png" alt="" width={40} height={37} className={styles.balloonIc} />
      <span className={styles.balloonNum} data-num={num} aria-hidden="true">
        {num}
      </span>
    </span>
  );
}

/** 라이브 방송 카드 — 홈 캐러셀 · /live 목록이 같이 쓴다 */
export default function LiveCard({
  item,
  headingLevel = 3,
  className,
  showPlatform = true,
}: {
  item: LiveItem;
  headingLevel?: 2 | 3;
  className?: string;
  /** 썸네일 오른쪽 위 플랫폼 라벨 — 제목에서 이미 플랫폼을 알려주는 홈 캐러셀은 끈다 */
  showPlatform?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={`${styles.card} ${className ?? ""}`}>
      <div className={styles.thumb}>
        <Image src={item.thumb} alt="" fill sizes="(max-width: 767px) 80vw, 360px" />
        {/* 위쪽 배지 줄: 왼쪽 LIVE · 오른쪽 (파트너면) PARTNER + (켜면) 플랫폼 — LIVE 와 PARTNER 는 같은 모양 · 크기, 색만 다름 */}
        <div className={styles.thumbBadges}>
          <LiveBadge />
          <span className={styles.thumbRight}>
            {item.partner ? <span className={styles.partnerBadge}>PARTNER</span> : null}
            {showPlatform ? <span className={styles.thumbPlatform}>{PLATFORM_LABEL[item.platform]}</span> : null}
          </span>
        </div>
        {item.platform === "soop" ? <BalloonCount value={item.donation} /> : null}
      </div>
      <div className={styles.body}>
        <Heading className={styles.title} title={item.title}>
          {item.title}
        </Heading>
        <div className={styles.who}>
          <Avatar src={item.avatar} alt="" size={28} live />
          <Link href="/streamer/s16" className={styles.channel}>
            {item.channel}
          </Link>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>시청자</dt>
            <dd>{fmt(item.viewers)}명</dd>
          </div>
          <div>
            <dt>후원</dt>
            <dd className={styles.donation}>{item.donation}</dd>
          </div>
        </dl>
        <p className={styles.meta}>
          <span className={styles.metaChat}>
            <ClockIcon />
            <span className="sr-only">방송 시간</span>
            {item.elapsed}
          </span>
          <span aria-hidden="true">·</span>
          <span className={styles.metaChat}>
            <ChatIcon />
            <span className="sr-only">채팅</span>
            {fmt(item.chats)}
          </span>
        </p>
        <ul className={styles.tags} aria-label="카테고리">
          {item.tags.map((t) => (
            <li key={t} className={styles.tag}>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
