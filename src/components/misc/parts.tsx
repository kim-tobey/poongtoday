"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import styles from "./misc.module.css";

/*
 * 5단계(A) 화면 공통 부품 — 커뮤니티 · 검색 · 알림 · 고객센터 · 서비스 상태 · 약관
 * 색 · 반경은 역할 토큰(--card, --line, --text-*, --accent, --r-*)만 쓴다.
 */

/** 화면 머리: 작은 영문 라벨 · 제목(H5) · 설명 · 오른쪽 버튼 */
export function PageHead({
  eyebrow,
  title,
  desc,
  meta,
  actions,
  titleExtra,
}: {
  eyebrow?: string;
  title: string;
  desc?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  titleExtra?: ReactNode;
}) {
  return (
    <header className={styles.head}>
      <div className={styles.headText}>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <div className={styles.titleRow}>
          <h1 className={`ds-h5 ${styles.title}`}>{title}</h1>
          {titleExtra}
        </div>
        {desc ? <p className={styles.desc}>{desc}</p> : null}
        {meta ? <p className={styles.meta}>{meta}</p> : null}
      </div>
      {actions ? <div className={styles.headActions}>{actions}</div> : null}
    </header>
  );
}

/** "예시" 표시 (실제 문서 · 실제 데이터가 아님) */
export function ExampleBadge({ children = "예시 문서" }: { children?: ReactNode }) {
  return <span className={styles.example}>{children}</span>;
}

/** 아래 선 탭 — 주소가 다른 화면 사이를 오가는 링크 탭 */
export function LinkTabs({ items, current, label }: { items: { href: string; label: string }[]; current: string; label: string }) {
  return (
    <nav className={styles.linkTabs} aria-label={label}>
      {items.map((it) => {
        const on = it.href === current;
        return (
          <Link key={it.href} href={it.href} className={on ? `${styles.linkTab} ${styles.linkTabOn}` : styles.linkTab} aria-current={on ? "page" : undefined}>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** 빈 상태 · 완료 안내 */
export function EmptyState({ icon, title, desc, children }: { icon?: ReactNode; title: string; desc?: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.empty}>
      {icon ? <span className={styles.emptyIcon}>{icon}</span> : null}
      <strong>{title}</strong>
      {desc ? <span>{desc}</span> : null}
      {children ? <div className={styles.emptyActions}>{children}</div> : null}
    </div>
  );
}

/** 화면 아래 잠깐 뜨는 안내 (브라우저 alert 대신) */
export function useToast() {
  const [msg, setMsg] = useState("");
  const [seq, setSeq] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((text: string) => {
    setMsg(text);
    setSeq((n) => n + 1);
  }, []);
  useEffect(() => {
    if (!msg) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2600);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [msg, seq]);
  const node = (
    <div className={styles.toastWrap} role="status" aria-live="polite">
      {msg ? (
        <div key={seq} className={styles.toast}>
          {msg}
        </div>
      ) : null}
    </div>
  );
  return { toast: node, show };
}

/** 아이콘 (선 아이콘, currentColor) */
export function Icon({ name, className }: { name: "check" | "search" | "bell" | "doc" | "lock" | "pen" | "image" | "chevron" | "close" | "up" | "down" | "share" | "flag" | "mail"; className?: string }) {
  const d: Record<typeof name, ReactNode> = {
    check: <path d="M5 12.5l4.2 4.2L19 7" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.4 15.4l5.1 5.1" />
      </>
    ),
    bell: (
      <>
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </>
    ),
    doc: (
      <>
        <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" />
        <path d="M14 3.5V8h4M9 12h6M9 15.5h6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
    pen: <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />,
    image: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
        <circle cx="9" cy="10" r="1.8" />
        <path d="M20.5 16l-5-5-8 8.5" />
      </>
    ),
    chevron: <path d="M9 5l7 7-7 7" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    up: <path d="M7 11l5-6 5 6M12 5v14" />,
    down: <path d="M7 13l5 6 5-6M12 19V5" />,
    share: (
      <>
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
      </>
    ),
    flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
    mail: (
      <>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="M4 7l8 6 8-6" />
      </>
    ),
  };
  return (
    <svg className={`${styles.icon} ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true">
      {d[name]}
    </svg>
  );
}

export { styles as miscStyles };
