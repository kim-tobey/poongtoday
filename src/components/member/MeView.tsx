"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/AppLink";
import { ProgressBar } from "@/components/ui";
import GradeEmblem from "@/components/ui/GradeEmblem";
import { DetailPage } from "@/components/detail/parts";
import { ME_TABS, type MemberData, type MeTab } from "@/data/member";
import { gradeOf } from "@/data/shop";
import { fmt } from "@/lib/format";
import { Field, Modal, Switch, useToast } from "./feedback";
import f from "./form.module.css";
import { ActivityPanel, ExchangesPanel, FavoritesPanel, PointsPanel } from "./MePanels";
import { AccountPanel, WithdrawPanel } from "./MeAccount";
import m from "./me.module.css";

/** /me/:tab — 왼쪽(모바일은 위) 탭 메뉴는 주소 이동, 내용은 탭별 패널 */
export default function MeView({ tab, data }: { tab: MeTab; data: MemberData }) {
  const { toast, toastNode } = useToast();
  const [nick, setNick] = useState(data.nick);
  const g = gradeOf(data.total);
  const label = ME_TABS.find((t) => t.key === tab)?.label ?? "내 정보";
  const menuRef = useRef<HTMLDivElement>(null);
  // 모바일 가로 메뉴 — 가려진 쪽 끝을 흐리게(왼쪽 · 오른쪽에 메뉴가 더 있다는 표시)
  const [more, setMore] = useState({ left: false, right: false });

  // 모바일 가로 메뉴: 지금 탭이 보이도록 가로 위치만 맞춘다
  useEffect(() => {
    const nav = menuRef.current;
    const on = nav?.querySelector<HTMLElement>("[aria-current=page]");
    if (!nav || !on || nav.scrollWidth <= nav.clientWidth) return;
    const left = on.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    nav.scrollLeft = left - (nav.clientWidth - on.offsetWidth) / 2;
  }, [tab]);

  useEffect(() => {
    const nav = menuRef.current;
    if (!nav) return;
    const check = () => {
      const max = nav.scrollWidth - nav.clientWidth;
      setMore({ left: nav.scrollLeft > 2, right: nav.scrollLeft < max - 2 });
    };
    check();
    nav.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      nav.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [tab]);

  return (
    <DetailPage>
      <div className={f.pageHead}>
        <div>
          <p className={m.eyebrow}>MY INFO</p>
          <h1 className={`ds-h5 ${f.pageTitle}`}>{label}</h1>
          <p className={f.pageDesc}>
            <b className={m.nick}>{nick}</b>님 · {g.cur.name} · 보유 {fmt(data.held)}P
          </p>
        </div>
      </div>

      <div className={m.layout}>
        <nav className={m.menu} aria-label="내 정보 메뉴">
          <div
            ref={menuRef}
            className={`${m.menuTrack} ${more.left ? m.moreLeft : ""} ${more.right ? m.moreRight : ""}`}
          >
            {ME_TABS.map((t) => (
              <Link
                key={t.key}
                href={`/me/${t.key}`}
                className={t.key === tab ? `${m.menuItem} ${m.menuOn}` : m.menuItem}
                aria-current={t.key === tab ? "page" : undefined}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </nav>

        <div className={m.content}>
          {tab === "summary" ? <SummaryPanel data={data} nick={nick} onNick={setNick} toast={toast} /> : null}
          {tab === "favorites" ? <FavoritesPanel data={data} toast={toast} /> : null}
          {tab === "points" ? <PointsPanel data={data} /> : null}
          {tab === "exchanges" ? <ExchangesPanel data={data} toast={toast} /> : null}
          {tab === "activity" ? <ActivityPanel data={data} /> : null}
          {tab === "account" ? <AccountPanel data={data} nick={nick} toast={toast} /> : null}
          {tab === "withdraw" ? <WithdrawPanel data={data} /> : null}
        </div>
      </div>
      {toastNode}
    </DetailPage>
  );
}

/* ───────── 내 정보 (요약 · SOOP 연동 · 공개 설정) ───────── */

type Toast = (text: string) => void;

function SummaryPanel({ data, nick, onNick, toast }: { data: MemberData; nick: string; onNick: (v: string) => void; toast: Toast }) {
  const g = gradeOf(data.total);
  const [attended, setAttended] = useState(false);
  const [held, setHeld] = useState(data.held);

  return (
    <div className={m.stack}>
      <div className={m.two}>
        <section className={f.card} aria-labelledby="me-grade">
          <h2 id="me-grade" className={m.cardLabel}>
            활동 등급
          </h2>
          <div className={m.gradeRow}>
            <GradeEmblem level={g.cur.level} size={48} />
            <div className={m.grow}>
              <p className={m.big}>{g.cur.name}</p>
              <p className={m.sub}>누적 {fmt(data.total)}P</p>
            </div>
          </div>
          <ProgressBar pct={g.pct} color="var(--accent)" className={m.bar} />
          <p className={m.sub}>{g.next ? `${g.next.name}까지 ${fmt(g.toNext)}P (${g.pct}%)` : "최고 등급이에요"}</p>
          <Link href="/shop" className={m.more}>
            등급 안내 보기 ›
          </Link>
        </section>

        <section className={f.card} aria-labelledby="me-point">
          <h2 id="me-point" className={m.cardLabel}>
            포인트
          </h2>
          <p className={m.bigPoint}>
            {fmt(held)}
            <small>P</small>
          </p>
          <p className={m.sub}>
            누적 {fmt(data.total)}P · 30일 내 소멸 예정 {fmt(data.expiring)}P
          </p>
          <div className={m.btnRow}>
            <Link href="/shop" className={`${f.btn} ${f.btnSm}`}>
              포인트 획득하기
            </Link>
            <button
              type="button"
              className={`${f.btn} ${f.btnSm} ${attended ? "" : f.btnPrimary}`}
              disabled={attended}
              onClick={() => {
                setAttended(true);
                setHeld((h) => h + 50);
                toast("출석했어요 · +50P 적립 (화면 시연)");
              }}
            >
              {attended ? "오늘 출석 완료" : "출석하기"}
            </button>
          </div>
        </section>
      </div>

      <SoopLinkCard initial={data.soopLinked} toast={toast} />

      <section className={f.card} aria-labelledby="me-privacy">
        <h2 id="me-privacy" className={`ds-h6 ${m.cardTitle}`}>
          공개 설정
        </h2>
        <p className={m.sub}>후원자로 집계된 내 정보를 다른 사람에게 보일지 정해요. SOOP 계정을 연동하면 적용돼요.</p>
        <PrivacySwitches data={data} toast={toast} />
      </section>

      <section className={f.card} aria-labelledby="me-etc">
        <h2 id="me-etc" className={`ds-h6 ${m.cardTitle}`}>
          계정
        </h2>
        <NickRow nick={nick} days={data.nickChangeDays} onNick={onNick} toast={toast} />
        <div className={m.row}>
          <div className={m.grow}>
            <p className={m.rowLabel}>차단한 사용자</p>
            <p className={m.sub}>0명 · 차단한 사용자의 글 · 댓글이 보이지 않아요</p>
          </div>
          <button type="button" className={`${f.btn} ${f.btnSm}`} onClick={() => toast("차단한 사용자가 없어요")}>
            관리
          </button>
        </div>
        <div className={m.row}>
          <div className={m.grow}>
            <p className={m.rowLabel}>가입일</p>
            <p className={m.sub}>
              {data.joined} · @{data.id}
            </p>
          </div>
          <Link href="/me/account" className={`${f.btn} ${f.btnSm}`}>
            회원정보 수정
          </Link>
        </div>
      </section>
    </div>
  );
}

function PrivacySwitches({ data, toast }: { data: MemberData; toast: Toast }) {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(data.privacy.map((p) => [p.key, p.on])));
  return (
    <div>
      {data.privacy.map((p) => (
        <Switch
          key={p.key}
          label={p.label}
          desc={p.desc}
          checked={on[p.key]}
          onChange={(v) => {
            setOn((o) => ({ ...o, [p.key]: v }));
            toast("공개 설정을 저장했어요");
          }}
        />
      ))}
    </div>
  );
}

/** SOOP 계정 연동 — 연동 안 됨 → 아이디 입력 → 인증 코드 확인 → 연동됨 (화면 상태) */
function SoopLinkCard({ initial, toast }: { initial: boolean; toast: Toast }) {
  const [linked, setLinked] = useState(initial);
  const [soopId, setSoopId] = useState("");
  const [step, setStep] = useState<"none" | "id" | "code" | "unlink">("none");
  const [idInput, setIdInput] = useState("");
  const [err, setErr] = useState("");
  const code = `PT-${((idInput.length || 1) * 7919) % 9000 + 1000}-OK`;
  const masked = soopId ? `${soopId.slice(0, 3)}${"*".repeat(Math.max(1, soopId.length - 3))}` : "";

  return (
    <section className={`${f.card} ${m.soop}`} aria-labelledby="me-soop">
      <div className={m.grow}>
        <div className={m.soopHead}>
          <h2 id="me-soop" className={`ds-h6 ${m.cardTitle}`}>
            SOOP 계정 연동
          </h2>
          <span className={linked ? m.stateOn : m.stateOff}>{linked ? `연동됨 · ${masked}` : "연동 안 됨"}</span>
        </div>
        <p className={m.sub}>
          {linked
            ? "교환은 연동 후 72시간이 지나야 가능해요. 연동하면 내 후원 기록의 공개 여부를 직접 정할 수 있어요."
            : "연동하면 퀵뷰를 교환할 수 있어요. 연동 후 72시간이 지나야 교환할 수 있어요."}
        </p>
      </div>
      {linked ? (
        <button type="button" className={`${f.btn} ${f.btnGhost}`} onClick={() => setStep("unlink")}>
          연동 해제
        </button>
      ) : (
        <button
          type="button"
          className={`${f.btn} ${f.btnPrimary}`}
          onClick={() => {
            setIdInput("");
            setErr("");
            setStep("id");
          }}
        >
          연동하기
        </button>
      )}

      <Modal
        open={step === "id"}
        title="SOOP 계정 연동"
        onClose={() => setStep("none")}
        actions={
          <>
            <button type="button" className={f.btn} onClick={() => setStep("none")}>
              취소
            </button>
            <button
              type="button"
              className={`${f.btn} ${f.btnPrimary}`}
              onClick={() => {
                if (!idInput.trim()) {
                  setErr("아이디를 입력해 주세요");
                  return;
                }
                setStep("code");
              }}
            >
              다음
            </button>
          </>
        }
      >
        <p>SOOP 아이디를 입력하면 인증 코드를 안내해요. (화면 시연 · 실제 인증 없음)</p>
        <Field label="SOOP 아이디" htmlFor="soop-id" msg={err || undefined} msgTone="err">
          <input
            id="soop-id"
            className={f.input}
            value={idInput}
            onChange={(e) => {
              setIdInput(e.target.value.replace(/\s/g, ""));
              setErr("");
            }}
            maxLength={20}
            autoComplete="off"
            aria-invalid={err ? true : undefined}
            aria-describedby="soop-id-m"
          />
        </Field>
      </Modal>

      <Modal
        open={step === "code"}
        title="인증 코드 확인"
        onClose={() => setStep("none")}
        actions={
          <>
            <button type="button" className={f.btn} onClick={() => setStep("none")}>
              취소
            </button>
            <button
              type="button"
              className={`${f.btn} ${f.btnPrimary}`}
              onClick={() => {
                setSoopId(idInput.trim());
                setLinked(true);
                setStep("none");
                toast("SOOP 계정을 연동했어요 · 교환은 72시간 뒤부터 가능해요");
              }}
            >
              인증 확인
            </button>
          </>
        }
      >
        <p>SOOP 방송국 소개글에 아래 코드를 30분 안에 붙여넣은 뒤 “인증 확인”을 눌러 주세요.</p>
        <code className={f.code}>{code}</code>
        <p className={f.fine}>화면 시연이라 소개글을 확인하지 않고 바로 연동돼요.</p>
      </Modal>

      <Modal
        open={step === "unlink"}
        title="연동 해제"
        onClose={() => setStep("none")}
        actions={
          <>
            <button type="button" className={f.btn} onClick={() => setStep("none")}>
              취소
            </button>
            <button
              type="button"
              className={`${f.btn} ${f.btnDanger}`}
              onClick={() => {
                setLinked(false);
                setSoopId("");
                setStep("none");
                toast("연동을 해제했어요");
              }}
            >
              해제
            </button>
          </>
        }
      >
        <p>연동을 해제하면 30일 동안 다시 연동할 수 없고 퀵뷰 교환을 이용할 수 없어요. 해제할까요?</p>
      </Modal>
    </section>
  );
}

function NickRow({ nick, days, onNick, toast }: { nick: string; days: number; onNick: (v: string) => void; toast: Toast }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  const [changed, setChanged] = useState(false);

  const submit = () => {
    const t = v.trim();
    if (t.length < 2 || t.length > 12) return setErr("2~12자로 입력해 주세요");
    if (!/^[가-힣A-Za-z0-9]+$/.test(t)) return setErr("한글 · 영문 · 숫자만 입력할 수 있어요");
    if (t === nick) return setErr("지금 쓰는 닉네임이에요");
    onNick(t);
    setChanged(true);
    setOpen(false);
    toast("닉네임을 변경했어요");
  };

  return (
    <div className={m.row}>
      <div className={m.grow}>
        <p className={m.rowLabel}>닉네임</p>
        <p className={m.sub}>
          {nick} · {days}일에 한 번 변경할 수 있어요
        </p>
      </div>
      <button
        type="button"
        className={`${f.btn} ${f.btnSm}`}
        disabled={changed}
        onClick={() => {
          setV(nick);
          setErr("");
          setOpen(true);
        }}
      >
        {changed ? `변경 (${days}일 후)` : "변경"}
      </button>
      <Modal
        open={open}
        title="닉네임 변경"
        onClose={() => setOpen(false)}
        actions={
          <>
            <button type="button" className={f.btn} onClick={() => setOpen(false)}>
              취소
            </button>
            <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={submit}>
              변경
            </button>
          </>
        }
      >
        <Field label="새 닉네임" htmlFor="nick-new" msg={err || "2~12자, 중복 불가"} msgTone={err ? "err" : "hint"}>
          <input
            id="nick-new"
            className={f.input}
            value={v}
            maxLength={12}
            onChange={(e) => {
              setV(e.target.value);
              setErr("");
            }}
            aria-invalid={err ? true : undefined}
            aria-describedby="nick-new-m"
          />
        </Field>
      </Modal>
    </div>
  );
}
