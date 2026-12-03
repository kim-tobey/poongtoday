import Image from "next/image";
import Link from "./AppLink";
import styles from "./ui.module.css";

/** 플랫폼 분류 → 앱 아이콘 · 색. 커뮤니티 토픽 이름(유튜브)과 영문 이름(YouTube)을 둘 다 받는다 */
const PLAT_SOOP = { icon: "/images/platforms/soop.png", cls: styles.platSoop };
const PLAT_YT = { icon: "/images/platforms/youtube.png", cls: styles.platYt };
const PLATFORMS: Record<string, { icon: string; cls: string }> = {
  SOOP: PLAT_SOOP,
  YouTube: PLAT_YT,
  유튜브: PLAT_YT,
  치지직: { icon: "/images/platforms/chzzk.png", cls: styles.platCz },
  펀네이션: { icon: "/images/platforms/funnation.png", cls: styles.platFn },
};

/**
 * 분류 라벨 — 커뮤니티 토픽 · 홈 HOT 라이브 · 스트리머 상세의 플랫폼 표기를 한 모양으로 (높이 20).
 * 플랫폼(SOOP · 유튜브 · 치지직 · 펀네이션)이면 앱 아이콘 12 + 이름 + 브랜드색, 나머지 토픽은 회색 알약.
 * href 를 주면 링크. DESIGN.md "분류 라벨" 참고.
 */
export default function TopicLabel({ label, href, className }: { label: string; href?: string; className?: string }) {
  const p = PLATFORMS[label];
  const cls = `${styles.topicLabel} ${p ? `${styles.topicLabelPlat} ${p.cls}` : ""} ${className ?? ""}`;
  const body = (
    <>
      {p ? <Image src={p.icon} alt="" width={12} height={12} /> : null}
      {label}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <span className={cls}>{body}</span>
  );
}
