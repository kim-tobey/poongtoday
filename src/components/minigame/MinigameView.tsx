"use client";

import { useCallback, useMemo, useState } from "react";
import { RankMark } from "@/components/ui";
import { DetailPage } from "@/components/detail/parts";
import f from "@/components/member/form.module.css";
import type { MinigameData } from "@/data/minigame";
import { DUMMY_USER } from "@/lib/sitemap";
import { fmt } from "@/lib/format";
import RunnerGame from "./RunnerGame";
import s from "./minigame.module.css";

/** /minigame — 풍투 러너 + 주간 랭킹 TOP 10 */
export default function MinigameView({ data }: { data: MinigameData }) {
  const [myBest, setMyBest] = useState(0);
  const onBest = useCallback((b: number) => setMyBest(b), []);

  // 내 최고 점수가 TOP 10 안이면 랭킹에 끼워 넣어 보여 준다 (이 브라우저 기록 · 화면 시연)
  const { rows, myRank } = useMemo(() => {
    const all = data.top.map((r) => ({ nick: r.nick, score: r.score, me: false }));
    if (myBest > 0) all.push({ nick: DUMMY_USER.nickname, score: myBest, me: true });
    all.sort((a, b) => b.score - a.score || (a.me ? 1 : -1));
    const ranked = all.map((r, i) => ({ ...r, rank: i + 1 }));
    const mine = ranked.find((r) => r.me);
    return { rows: ranked.slice(0, 10), myRank: mine ?? null };
  }, [data.top, myBest]);

  return (
    <DetailPage>
      <div className={f.pageHead}>
        <div>
          <p className={s.eyebrow}>MINI GAME</p>
          <h1 className={`ds-h5 ${f.pageTitle}`}>
            미니게임 <span className={s.beta}>BETA</span>
          </h1>
          <p className={f.pageDesc}>사이트에 머무른 유저끼리 소소하게 경쟁하는 미니게임이에요.</p>
        </div>
      </div>

      <div className={s.layout}>
        <section className={`${f.card} ${s.playCard}`} aria-labelledby="mg-title">
          <div className={s.cardHead}>
            <h2 id="mg-title" className={`ds-h6 ${s.cardTitle}`}>
              풍투 러너
            </h2>
            <span className={s.who}>{DUMMY_USER.nickname}님의 점수는 주간 랭킹에 반영돼요</span>
          </div>
          <RunnerGame onBest={onBest} />
        </section>

        <aside className={`${f.card} ${s.rankCard}`} aria-labelledby="mg-rank">
          <div className={s.cardHead}>
            <h2 id="mg-rank" className={`ds-h6 ${s.cardTitle}`}>
              주간 랭킹 TOP 10
            </h2>
            <span className={f.demoNote}>예시 데이터</span>
          </div>
          <p className={s.reset}>
            매주 월요일 00:00 초기화 · 이번 주 {data.weekLabel}
            <br />
            다음 초기화 {data.resetLabel}
          </p>
          <ol className={s.rankList}>
            {rows.map((r) => (
              <li key={`${r.nick}-${r.rank}`} className={r.me ? `${s.rankRow} ${s.rankMe}` : s.rankRow}>
                <RankMark rank={r.rank} />
                <span className={s.rankNick}>
                  {r.nick}
                  {r.me ? <span className={s.meTag}>나</span> : null}
                </span>
                <span className={s.rankScore}>{fmt(r.score)}</span>
              </li>
            ))}
          </ol>
          <div className={s.mine}>
            <span className={s.mineLabel}>현재 내 랭킹</span>
            {myRank ? (
              <span className={s.mineValue}>
                {myRank.rank}위 · {fmt(myRank.score)}점
              </span>
            ) : (
              <span className={s.mineEmpty}>이번 주 기록이 없어요. 게임을 플레이하면 순위가 표시돼요</span>
            )}
          </div>
          <p className={s.rankNote}>
            주간 단위로 게임 랭킹이 리셋되며 1등에게는 퀵뷰가 지급됩니다. 1등 보상(퀵뷰)은 표시용 예시이며 실제 지급은 없어요. 내 기록은 이 브라우저에만 저장돼요.
          </p>
        </aside>
      </div>
    </DetailPage>
  );
}
