"use client";

import { useEffect, useState } from "react";
import { Moon3D, Sun3D } from "./Icons3D";
import styles from "./Header.module.css";

type Theme = "dark" | "light";

function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/** 다크 · 라이트 모드 아이콘 버튼 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => setTheme(readTheme()), []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      sessionStorage.setItem("ptd-theme", next); // 이 탭에서만 유지 — 새로 접속하면 다시 다크
    } catch {
      /* 저장이 막혀 있어도 화면 전환은 그대로 동작 */
    }
    setTheme(next);
  };

  const label = theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";


  return (
    <button type="button" className={`${styles.iconButton} ${styles.icon3d}`} onClick={toggle} aria-label={label} title={label}>
      {theme === "dark" ? <Moon3D /> : <Sun3D />}
    </button>
  );
}
