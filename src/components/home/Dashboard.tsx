import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { Avatar, Delta } from "@/components/ui";
import RankCrown from "@/components/ui/RankCrown";
import { fmt } from "@/lib/format";
import type { StatCardData, WindEntry } from "@/data/home";
import { SectionHead } from "./parts";
import WindTimer from "./WindTimer";
import styles from "./home.module.css";

/** 지표 제목 옆 아이콘 (poonggo.com 의 오늘 별풍선 · 누적 별풍선 아이콘) */
const STAT_ICON: Partial<Record<StatCardData["kind"], string>> = {
  don: "/images/ic-stat-today.png",
  cum: "/images/ic-stat-cum.png",
};

/* ── 지표 카드 ── */
function StatCard({ stat }: { stat: StatCardData }) {
  return (
    <div
      className={`${styles.stat} ${styles[`stat_${stat.kind}`]}`}
    >
      <h3 className={styles.statLabel}>
        {STAT_ICON[stat.kind] ? (
          <Image
            src={STAT_ICON[stat.kind]!}
            alt=""
            width={22}
            height={22}
            className={styles.statIcon}
          />
        ) : null}
        {stat.label}
      </h3>
      {/* 숫자 · 단위 옆에 증감률 라벨 (비교 기준 설명은 화면 읽기 프로그램에만) */}
      <p className={styles.statValueRow}>
        <span className={styles.statValue}>{fmt(stat.value)}</span>
        <span className={styles.statUnit}>{stat.unit}</span>
        <Delta value={stat.delta} className={`${styles.statDeltaTag} ${stat.delta >= 0 ? styles.statDeltaUp : styles.statDeltaDown}`} />
        <span className="sr-only">({stat.note})</span>
      </p>
    </div>
  );
}

/** 막대 최대 높이(px) — 1위가 이 높이 */
const BAR_MAX = 180;

/* ── 1시간 풍력 랭킹 10: 1위부터 10위까지 가로로 늘어선 세로 막대 ── */
function WindChart({ wind }: { wind: WindEntry[] }) {
  const max = wind[0]?.value || 1;
  return (
    <section
      className={`${styles.card} ${styles.windCard}`}
      aria-labelledby="wind-title"
    >
      <SectionHead
        id="wind-title"
        title={
          <>
            <span aria-hidden="true">📈 </span>시간 풍력 랭킹 10
          </>
        }
        desc="최근 1시간, 가장 많은 후원을 받은 스트리머"
        tag={<WindTimer />}
      />
      <div>
        <div
          className={styles.windScroll}
          tabIndex={0}
          aria-label="시간 풍력 1위부터 10위까지의 세로 막대 그래프"
        >
          <ol className={styles.windChart}>
            {wind.map((w, i) => (
              <li
                key={w.name}
                className={`${styles.windCol} ${[styles.windChamp, styles.windSilver, styles.windBronze][i] ?? ""}`}
              >
                <Link
                  href="/streamer/s16"
                  className={styles.windLink}
                  aria-label={`${i + 1}위 ${w.name}, 시간당 후원 ${fmt(w.value)}개, 상세 보기`}
                >
                  <span className={styles.windStack}>
                    <span className={styles.windAvatar}>
                      <Avatar
                        src={w.avatar}
                        alt=""
                        size={40}
                        live={w.live}
                        rank={i + 1}
                        rankFirst
                      />
                      <RankCrown rank={i + 1} avatarSize={40} />
                    </span>
                    <strong className={styles.windValue}>{fmt(w.value)}</strong>
                    <span
                      className={styles.windBar}
                      style={{
                        height: `${Math.max(8, Math.round((BAR_MAX * w.value) / max))}px`,
                      }}
                      aria-hidden="true"
                    />
                  </span>
                  <span className={styles.windLabel}>
                    <span className={styles.windRank}>{i + 1}위</span>
                    <span className={styles.windName}>{w.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <p className={styles.windHint}>좌우로 밀어 전체 순위를 확인하세요 →</p>
      </div>
    </section>
  );
}

/* ── 오늘의 지표 4개(한 줄) + [1시간 풍력 랭킹 10 (80%) | 옆 칸 (20%, HOT 라이브)] ── */
export default function Dashboard({
  stats,
  wind,
  aside,
}: {
  stats: StatCardData[];
  wind: WindEntry[];
  /** 1시간 풍력 오른쪽에 붙는 칸 */
  aside?: React.ReactNode;
}) {
  return (
    <>
      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          오늘의 지표
        </h2>
        <div className={styles.statGrid}>
          {stats.map((s) => (
            <StatCard key={s.kind} stat={s} />
          ))}
        </div>
      </section>
      <div className={styles.windRow}>
        <WindChart wind={wind} />
        {aside}
      </div>
    </>
  );
}
