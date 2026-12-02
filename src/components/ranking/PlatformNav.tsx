import Link from "@/components/ui/AppLink";
import { PLATFORM_META, platformSubNav, type DataPlatform } from "@/lib/platforms";
import styles from "./ranking.module.css";

/** 유튜브 · 치지직 화면 위의 작은 하위 탭: 통계 · 라이브 랭킹 · 후원자 랭킹 · (유튜브) 채널 랭킹 */
export default function PlatformNav({ platform, current }: { platform: Exclude<DataPlatform, "soop">; current: string }) {
  const items = platformSubNav(platform);
  return (
    <nav className={styles.subNav} aria-label={`${PLATFORM_META[platform].name} 데이터`}>
      {items.map((it) => (
        <Link
          key={it.key}
          href={it.href}
          className={it.key === current ? `${styles.subNavItem} ${styles.subNavOn}` : styles.subNavItem}
          aria-current={it.key === current ? "page" : undefined}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
