/* eslint-disable @next/next/no-img-element -- 테마별 SVG 로고는 최적화가 필요 없다 */
import styles from "./ui.module.css";

/** 다크 테마에서만 / 라이트 테마에서만 보이는 감싸개 */
function ThemeOnly({ theme, children }: { theme: "dark" | "light"; children: React.ReactNode }) {
  return <span className={theme === "dark" ? styles.onlyDark : styles.onlyLight}>{children}</span>;
}

/** 테마에 따라 다크/라이트 로고를 바꿔 보여준다. */
export default function Logo({ className }: { className?: string }) {
  return (
    <>
      <ThemeOnly theme="dark">
        <img src="/images/logo-dark.svg" alt="풍투데이" className={className} />
      </ThemeOnly>
      <ThemeOnly theme="light">
        <img src="/images/logo-light.svg" alt="풍투데이" className={className} />
      </ThemeOnly>
    </>
  );
}

const PLATFORM_SRC = {
  soop: { dark: "/images/plat-soop.png", light: "/images/plat-soop-light.png", alt: "SOOP" },
  youtube: { dark: "/images/plat-youtube.svg", light: "/images/plat-youtube-light.svg", alt: "YouTube" },
  chzzk: { dark: "/images/plat-chzzk.svg", light: "/images/plat-chzzk-light.svg", alt: "치지직" },
};

/** 플랫폼 로고 (SOOP / YouTube / 치지직). 다크·라이트용 이미지가 따로 있다. */
export function PlatformLogo({ platform, height = 10 }: { platform: keyof typeof PLATFORM_SRC; height?: number }) {
  const src = PLATFORM_SRC[platform];
  return (
    <>
      <ThemeOnly theme="dark">
        <img src={src.dark} alt={src.alt} style={{ height, width: "auto" }} className={styles.block} />
      </ThemeOnly>
      <ThemeOnly theme="light">
        <img src={src.light} alt={src.alt} style={{ height, width: "auto" }} className={styles.block} />
      </ThemeOnly>
    </>
  );
}
