"use client";

import { useEffect, useState } from "react";
import { MiniTag } from "./parts";
import styles from "./home.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const hhmmss = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

/** 다음 정각까지 남은 초 (시간 풍력은 1시간 단위로 다시 집계) */
function secondsToNextHour() {
  const now = new Date();
  return 3600 - (now.getMinutes() * 60 + now.getSeconds());
}

/**
 * 시간 풍력 랭킹 10 제목 옆 라벨 — "다음 갱신까지 hh:mm:ss".
 * 서버 그림과 처음 화면이 어긋나지 않도록 시각은 화면에 붙은 뒤에 계산한다.
 */
export default function WindTimer() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(secondsToNextHour());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <MiniTag>
      다음 갱신까지
      {/* 라벨이 inline-flex 라 글자 사이 공백이 사라진다 → 앞 여백으로 띄운다 */}
      <span className={styles.hotTimer} role="timer">
        {left === null ? "--:--:--" : hhmmss(left)}
      </span>
    </MiniTag>
  );
}
