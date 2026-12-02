import Link from "@/components/ui/AppLink";
import { FOOTER_LINKS } from "@/lib/sitemap";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <p className={styles.name}>풍투데이</p>
          <p className={styles.tagline}>라이브를 더 가까이. 데이터를 더 명확하게.</p>
          <p className={styles.notice}>
            통계는 각 플랫폼 공개 데이터를 집계한 것으로 공식 수치와 다를 수 있습니다.
            <br />© 2026 풍투데이. All rights reserved.
          </p>
        </div>
        <nav className={styles.links} aria-label="사이트 정보">
          {FOOTER_LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
