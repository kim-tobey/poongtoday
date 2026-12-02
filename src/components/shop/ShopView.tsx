"use client";

import GradeEmblem, { GradeNumber } from "@/components/ui/GradeEmblem";
import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { ProgressBar } from "@/components/ui";
import { DetailPage, Section } from "@/components/detail/parts";
import { useToast } from "@/components/member/feedback";
import f from "@/components/member/form.module.css";
import { gradeOf, type MissionKey, type ShopData } from "@/data/shop";
import { fmt } from "@/lib/format";
import { ShopHead } from "./ShopHead";
import s from "./shop.module.css";

/** 미션 아이콘 (선 그림) */
const ICON: Record<MissionKey, string> = {
  attend: "M5 12.5l4.5 4.5L19 7.5",
  view: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5",
  write: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  comment: "M4 5h16v11H9l-5 4z",
  profile: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4",
};

/** /shop — 포인트 얻는 방법 · 활동 등급 */
export default function ShopView({ data }: { data: ShopData }) {
  const [held, setHeld] = useState(data.held);
  const [done, setDone] = useState<Record<MissionKey, number>>(
    () => Object.fromEntries(data.missions.map((m) => [m.key, m.done])) as Record<MissionKey, number>,
  );
  const { toast, toastNode } = useToast();
  const g = gradeOf(data.total);
  const todayMax = data.missions.reduce((sum, m) => sum + m.pt * m.cap, 0);
  const todayGot = data.missions.reduce((sum, m) => sum + m.pt * done[m.key], 0);

  const attend = () => {
    if (done.attend >= 1) return;
    setDone((d) => ({ ...d, attend: 1 }));
    setHeld((h) => h + 50);
    toast("출석했어요 · +50P 적립 (화면 시연)");
  };

  return (
    <DetailPage>
      <ShopHead current="/shop" held={held} />

      <div className={s.stack}>
        <Link href="/minigame" className={s.banner}>
          <span className={s.bannerTag}>미니게임</span>
          <span className={s.beta}>BETA</span>
          <span className={s.bannerText}>주간 랭킹 1등에게 퀵뷰 · 지금 도전해 보세요</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </Link>

        <Section
          title="활동하고, 포인트 받기"
          note="출석 1회 외 4개 미션은 각각 일 최대 5회 · 매일 00:00 초기화"
          right={
            <span className={s.today}>
              오늘 받은 포인트 <b>{fmt(todayGot)}P</b> / 최대 {fmt(todayMax)}P
            </span>
          }
        >
          <ul className={s.missions}>
            {data.missions.map((m) => {
              const n = done[m.key];
              const full = n >= m.cap;
              return (
                <li key={m.key} className={s.mission}>
                  <span className={s.missionIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d={ICON[m.key]} />
                    </svg>
                  </span>
                  <div className={s.missionText}>
                    <p className={s.missionName}>{m.name}</p>
                    <p className={s.missionDesc}>{m.desc}</p>
                    <p className={s.missionMeta}>
                      {m.cap === 1 ? "하루 1회" : `일 최대 ${m.cap}회`} · 최대 {fmt(m.cap * m.pt)}P ·{" "}
                      <b className={full ? s.full : undefined}>
                        {n}/{m.cap} 완료
                      </b>
                      {full ? " · 오늘 완료" : ""}
                    </p>
                  </div>
                  <span className={s.missionPt}>+{m.pt}P</span>
                  {m.key === "attend" ? (
                    <button type="button" className={`${f.btn} ${f.btnSm} ${full ? "" : f.btnPrimary}`} onClick={attend} disabled={full}>
                      {full ? "출석 완료" : m.action}
                    </button>
                  ) : full ? (
                    <button type="button" className={`${f.btn} ${f.btnSm}`} disabled>
                      오늘 완료
                    </button>
                  ) : (
                    <Link href={m.href ?? "/"} className={`${f.btn} ${f.btnSm}`}>
                      {m.action}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>

        <Section
          title="쌓이는 활동, 높아지는 등급"
          note="누적 획득 포인트로 Lv.1~Lv.7 활동 등급이 정해져요. 상품 교환에 쓰는 보유 포인트와는 별개입니다."
        >
          <div className={s.gradeNow}>
            <GradeEmblem level={g.cur.level} size={52} showNumber={false} />
            <div className={s.gradeNowText}>
              <p>
                현재 <b>{g.cur.name}</b> · 누적 {fmt(data.total)}P
              </p>
              <p className={s.gradeNext}>
                {g.next ? `다음 ${g.next.name}까지 ${fmt(g.toNext)}P (${g.pct}%)` : "최고 등급이에요"}
              </p>
              <ProgressBar pct={g.pct} color="var(--accent)" className={s.gradeBar} />
            </div>
          </div>
          <ol className={s.grades} aria-label="활동 등급 7단계">
            {data.grades.map((gr) => {
              const cur = gr.level === g.cur.level;
              return (
                <li key={gr.level} className={cur ? `${s.grade} ${s.gradeCur}` : s.grade} aria-current={cur ? "true" : undefined}>
                  <GradeEmblem level={gr.level} size={44} showNumber={false} />
                  <span className={s.gradeName}>
                    Lv <GradeNumber level={gr.level} font={13} />
                  </span>
                  <span className={s.gradeRange}>
                    {fmt(gr.min)}
                    {gr.max != null ? `~${fmt(gr.max)}P` : "P~"}
                  </span>
                  {cur ? <span className={s.gradeMe}>현재 등급</span> : null}
                </li>
              );
            })}
          </ol>
        </Section>

        <div className={`${f.card} ${s.cta}`}>
          <div>
            <p className={s.ctaTitle}>모은 포인트로 SOOP 퀵뷰를 교환해요</p>
            <p className={s.ctaDesc}>퀵뷰 7일 4,000P · 퀵뷰 플러스 7일 5,000P · 한 달에 1번</p>
          </div>
          <Link href="/shop/store" className={`${f.btn} ${f.btnPrimary}`}>
            포인트 사용하기
          </Link>
        </div>
      </div>
      {toastNode}
    </DetailPage>
  );
}
