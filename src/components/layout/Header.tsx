"use client";

import Link from "@/components/ui/AppLink";
import { useRoutePath } from "@/lib/useRoutePath";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/ui/Logo";
import { ACCOUNT_MENU, DUMMY_USER, NAV, navActive, type NavItem } from "@/lib/sitemap";
import GradeEmblem from "@/components/ui/GradeEmblem";
import AlertSettings from "./AlertSettings";
import { BellIcon, SearchIcon } from "./HeaderIcons";
import ThemeToggle from "./ThemeToggle";
import styles from "./Header.module.css";

/** 메뉴 옆 작은 배지 — BETA · AI 는 빨강 → 보라 그라데이션, NEW 는 라이브 빨강 */
function NavBadge({ text }: { text: string }) {
  return <span className={`${styles.badge} ${styles.badgeBeta} ${text === "NEW" ? styles.badgeNew : ""}`}>{text}</span>;
}

/** 하위 메뉴 중 지금 화면 — /community 첫 화면은 실시간 인기글(/community/live)과 같은 화면 */
function isCurrent(pathname: string, href: string) {
  return pathname === href || (pathname === "/community" && href === "/community/live");
}

/** 하위 메뉴가 있는 상단 메뉴 — 마우스를 올리거나 누르면 펼쳐진다 */
function NavGroup({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = useRoutePath();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className={styles.group} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={active ? `${styles.navLink} ${styles.navActive}` : styles.navLink}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
      >
        {item.label}
        {item.badge ? <NavBadge text={item.badge} /> : null}
        <svg className={styles.caret} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className={styles.dropdown}>
          {item.children!.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className={isCurrent(pathname, c.href) ? `${styles.dropItem} ${styles.dropItemActive}` : styles.dropItem}
              aria-current={isCurrent(pathname, c.href) ? "page" : undefined}
            >
              {c.label}
              {c.badge ? <NavBadge text={c.badge} /> : null}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** 오른쪽 위 계정 메뉴 (더미 로그인 상태): 칭호 아이콘 + 등급 · 닉네임 */
function AccountMenu() {
  const [open, setOpen] = useState(false);
  const pathname = useRoutePath();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div className={styles.group} ref={ref}>
      <button
        type="button"
        className={styles.profile}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`${DUMMY_USER.nickname}님 계정 메뉴 (Lv.${DUMMY_USER.level})`}
        onClick={() => setOpen((v) => !v)}
      >
        <GradeEmblem level={DUMMY_USER.level} size={30} className={styles.profileEmblem} />
        <span className={styles.profileName}>{DUMMY_USER.nickname}님</span>
        <svg className={styles.profileCaret} data-open={open} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className={`${styles.dropdown} ${styles.dropdownEnd}`}>
          <div className={styles.profileSummary}>
            <GradeEmblem level={DUMMY_USER.level} size={40} />
            <div>
              {/* 위계: 닉네임(주) → 등급(보조) */}
              <strong>{DUMMY_USER.nickname}님</strong>
              <small>Lv.{DUMMY_USER.level} 활동 등급</small>
            </div>
          </div>
          <Link href="/shop/store" className={styles.wallet}>
            <span>보유 포인트</span>
            <b>{DUMMY_USER.points.toLocaleString("ko-KR")}P</b>
          </Link>
          <div className={styles.dropRule} />
          {ACCOUNT_MENU.map((m) => (
            <Link key={m.href} href={m.href} className={styles.dropItem}>
              {m.label}
            </Link>
          ))}
          <div className={styles.dropRule} />
          <Link href="/login" className={styles.dropItem}>
            로그아웃
          </Link>
        </div>
      )}
    </div>
  );
}


export default function Header() {
  const pathname = useRoutePath();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <div className={styles.side}>
          <Link href="/" aria-label="풍투데이 홈" className={styles.logoLink}>
            <Logo className={styles.logo} />
          </Link>
        </div>

        <nav className={styles.desktopNav} aria-label="주요 메뉴">
          {NAV.map((item) => {
            const active = navActive(pathname, item);
            if (item.children && !item.direct) return <NavGroup key={item.label} item={item} active={active} />;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? `${styles.navLink} ${styles.navActive}` : styles.navLink}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
                {item.badge ? <NavBadge text={item.badge} /> : null}
              </Link>
            );
          })}
        </nav>

        <div className={`${styles.side} ${styles.sideEnd}`}>
          <Link href="/search" className={`${styles.iconButton} ${styles.iconLine}`} aria-label="검색" title="검색">
            <SearchIcon />
          </Link>
          <Link href="/notifications" className={`${styles.iconButton} ${styles.iconLine} ${styles.bell}`} aria-label={`알림 ${DUMMY_USER.unread}개`} title="알림">
            <BellIcon />
            {DUMMY_USER.unread > 0 ? <span className={styles.dot}>{DUMMY_USER.unread}</span> : null}
          </Link>
          <AlertSettings />
          <ThemeToggle />
          <span className={styles.desktopOnly}>
            <AccountMenu />
          </span>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.mobileOnly}`}
            aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="3.5" y1="7" x2="20.5" y2="7" />
              <line x1="3.5" y1="12" x2="20.5" y2="12" />
              <line x1="3.5" y1="17" x2="20.5" y2="17" />
            </svg>
          </button>
        </div>
      </div>

      {/* 모바일 전체 메뉴 */}
      {menuOpen && (
        <div id="mobile-menu" className={styles.mobileMenu}>
          <div className={styles.mobileUser}>
            <GradeEmblem level={DUMMY_USER.level} size={26} />
            <span className={styles.profileTier}>Lv.{DUMMY_USER.level}</span>
            <strong>{DUMMY_USER.nickname}님</strong>
            <Link href="/shop/store" className={styles.points}>
              {DUMMY_USER.points.toLocaleString("ko-KR")}P
            </Link>
          </div>
          {NAV.map((item) => (
            <div key={item.label} className={styles.mobileGroup}>
              {item.children ? (
                <>
                  <p className={styles.mobileGroupTitle}>
                    {item.label}
                    {item.badge ? <NavBadge text={item.badge} /> : null}
                  </p>
                  {item.children.map((c) => (
                    <Link key={c.href} href={c.href} className={styles.mobileMenuItem}>
                      {c.label}
                      {c.badge ? <NavBadge text={c.badge} /> : null}
                    </Link>
                  ))}
                </>
              ) : (
                <Link href={item.href} className={`${styles.mobileMenuItem} ${styles.mobileMenuTop}`}>
                  {item.label}
                  {item.badge ? <NavBadge text={item.badge} /> : null}
                </Link>
              )}
            </div>
          ))}
          <div className={styles.mobileGroup}>
            <p className={styles.mobileGroupTitle}>내 계정</p>
            {ACCOUNT_MENU.map((m) => (
              <Link key={m.href} href={m.href} className={styles.mobileMenuItem}>
                {m.label}
              </Link>
            ))}
            <Link href="/login" className={styles.mobileMenuItem}>
              로그아웃
            </Link>
          </div>
        </div>
      )}

      {/* 모바일 가로 탭 (상단 메뉴 7개) */}
      <nav className={styles.mobileNav} aria-label="주요 메뉴">
        {NAV.map((item) => {
          const active = navActive(pathname, item);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={active ? `${styles.mobileTab} ${styles.mobileTabActive}` : styles.mobileTab}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      {/* 하위 메뉴 줄: 지금 메뉴에 하위 화면이 있으면 (SOOP · 펀네이션 데이터 · 커뮤니티 게시판) 메뉴 아래 한 줄에 칩으로 늘 보여 준다 (넓은 · 좁은 화면 공통) */}
      {(() => {
        const group = NAV.find((item) => item.children && navActive(pathname, item));
        if (!group) return null;
        return (
          <nav className={styles.subNav} aria-label={`${group.label} 하위 메뉴`}>
            {group.children!.map((c) => {
              const on = isCurrent(pathname, c.href);
              return (
                <Link
                  key={c.href}
                  href={c.href}
                  className={on ? `${styles.subItem} ${styles.subOn}` : styles.subItem}
                  aria-current={on ? "page" : undefined}
                >
                  {c.label}
                  {c.badge ? <NavBadge text={c.badge} /> : null}
                </Link>
              );
            })}
          </nav>
        );
      })()}
    </header>
  );
}
