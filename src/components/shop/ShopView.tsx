"use client";

import GradeEmblem from "@/components/ui/GradeEmblem";
import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { ProgressBar } from "@/components/ui";
import { DetailPage, Section } from "@/components/detail/parts";
import { useToast } from "@/components/member/feedback";
import f from "@/components/member/form.module.css";
import { gradeOf, type MissionKey, type ShopData } from "@/data/shop";
import { fmt } from "@/lib/format";
import { ShopHead } from "./ShopHead";
import { AttendIcon, ChatIcon, GameIcon, PencilIcon, PostViewIcon, ProfileViewIcon } from "@/components/ui/StatIcons";
import s from "./shop.module.css";

/** 미션 아이콘 — 사이트 공통 아이콘 스타일 (꽉 찬 모양 + 위아래 그라데이션, 흰 디테일) */
const ICON: Record<MissionKey, () => React.JSX.Element> = {
  attend: AttendIcon,
  view: PostViewIcon,
  write: PencilIcon,
  comment: ChatIcon,
  profile: ProfileViewIcon,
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
          <span className={s.bannerTag}>
            <GameIcon />
            미니게임
          </span>
          <span className={s.bannerText}>
            주간 랭킹 1등에게 퀵뷰 · 지금 도전해 보세요
            <span className={s.beta}>BETA</span>
          </span>
          <svg className={s.bannerArrow} viewBox="0 0 24 24" aria-hidden="true">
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
              const MissionIcon = ICON[m.key];
              return (
                <li key={m.key} className={s.mission}>
                  <span className={s.missionIcon} aria-hidden="true">
                    <MissionIcon />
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
            <GradeEmblem level={g.cur.level} size={52} />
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
                  {/* 숫자는 아이콘 안에 있으므로 "Lv N" 글자는 두지 않는다 (화면 읽기용 이름만) */}
                  <GradeEmblem level={gr.level} size={64} title={`Lv.${gr.level}`} />
                  <span className={s.gradeRange}>
                    {fmt(gr.min)}
                    {gr.max != null ? `~${fmt(gr.max)}P` : "P~"}
                  </span>
                  {cur ? (
                    <span className={s.gradeMe}>
                      {/* 위 아이콘을 가리키는 화살표 */}
                      <svg viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M6 10V2.5M2.8 5.5 6 2.3l3.2 3.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      현재 등급
                    </span>
                  ) : null}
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
