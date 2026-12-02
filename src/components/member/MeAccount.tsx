"use client";

import { useState, type FormEvent } from "react";
import Link from "@/components/ui/AppLink";
import type { MemberData } from "@/data/member";
import { fmt } from "@/lib/format";
import { Field, MAIL_RE, Modal, PasswordInput, PwChecklist, mmss, pwOk, useCountdown } from "./feedback";
import f from "./form.module.css";
import m from "./me.module.css";

type Toast = (text: string) => void;

/* ───────── 회원정보 수정 ───────── */

export function AccountPanel({ data, nick, toast }: { data: MemberData; nick: string; toast: Toast }) {
  const [ok, setOk] = useState(false);
  const [gatePw, setGatePw] = useState("");
  const [gateErr, setGateErr] = useState("");

  if (!ok) {
    return (
      <section className={`${f.card} ${m.narrow}`} aria-labelledby="ac-gate">
        <h2 id="ac-gate" className={`ds-h6 ${m.cardTitle}`}>
          비밀번호 확인
        </h2>
        <p className={m.sub}>회원정보를 안전하게 보호하기 위해 비밀번호를 한 번 더 확인해요.</p>
        <form
          className={m.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (!gatePw) return setGateErr("비밀번호를 입력해 주세요");
            setGatePw("");
            setOk(true);
          }}
          noValidate
        >
          <Field label="비밀번호" htmlFor="ac-gp" msg={gateErr || undefined} msgTone="err">
            <PasswordInput
              id="ac-gp"
              value={gatePw}
              onChange={(v) => {
                setGatePw(v);
                setGateErr("");
              }}
              autoComplete="current-password"
              invalid={!!gateErr}
            />
          </Field>
          <button type="submit" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock}`}>
            확인
          </button>
          <p className={m.fine}>화면 시연이라 아무 비밀번호나 입력하면 넘어가요. 입력한 값은 저장하지 않아요.</p>
        </form>
        <Link href="/me/summary" className={m.more}>
          내 정보로 돌아가기
        </Link>
      </section>
    );
  }

  return (
    <section className={f.card} aria-labelledby="ac-info">
      <h2 id="ac-info" className={`ds-h6 ${m.cardTitle}`}>
        회원 정보
      </h2>
      <div className={m.row}>
        <div className={m.grow}>
          <p className={m.rowLabel}>아이디</p>
          <p className={m.sub}>@{data.id} · 아이디는 변경할 수 없어요</p>
        </div>
      </div>
      <div className={m.row}>
        <div className={m.grow}>
          <p className={m.rowLabel}>닉네임</p>
          <p className={m.sub}>
            {nick} · {data.nickChangeDays}일에 한 번 변경할 수 있어요
          </p>
        </div>
        <Link href="/me/summary" className={`${f.btn} ${f.btnSm}`}>
          변경
        </Link>
      </div>
      <PasswordChange toast={toast} />
      <EmailChange current={data.email} toast={toast} />
      <div className={m.row}>
        <div className={m.grow}>
          <p className={m.rowLabel}>회원 탈퇴</p>
          <p className={m.sub}>탈퇴하면 보유 포인트와 기록이 사라지고 되돌릴 수 없어요</p>
        </div>
        <Link href="/me/withdraw" className={`${f.btn} ${f.btnSm} ${f.btnGhost}`}>
          회원 탈퇴
        </Link>
      </div>
    </section>
  );
}

function PasswordChange({ toast }: { toast: Toast }) {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState("");
  const [nw, setNw] = useState("");
  const [nw2, setNw2] = useState("");
  const [tried, setTried] = useState(false);

  const reset = () => {
    setCur("");
    setNw("");
    setNw2("");
    setTried(false);
  };
  const nwMsg = !nw ? (tried ? "새 비밀번호를 입력해 주세요" : "") : /\s/.test(nw) ? "공백은 사용할 수 없어요" : !pwOk(nw) ? "영문 · 숫자 · 특수문자를 모두 포함해 8자 이상 입력해 주세요" : cur && nw === cur ? "현재와 다른 비밀번호를 입력해 주세요" : "사용할 수 있는 비밀번호예요";
  const nwBad = !!nwMsg && nwMsg !== "사용할 수 있는 비밀번호예요";
  const nw2Msg = !nw2 ? (tried && nw ? "새 비밀번호를 한 번 더 입력해 주세요" : "") : nw2 !== nw ? "비밀번호가 일치하지 않아요" : "비밀번호가 일치해요";
  const nw2Bad = !!nw2Msg && nw2Msg !== "비밀번호가 일치해요";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!cur || !nw || nwBad || !nw2 || nw2Bad) return;
    reset();
    setOpen(false);
    toast("비밀번호를 변경했어요 (화면 시연)");
  };

  return (
    <div className={m.rowBlock}>
      <div className={m.row}>
        <div className={m.grow}>
          <p className={m.rowLabel}>비밀번호</p>
          <p className={m.sub}>영문 · 숫자 · 특수문자를 모두 포함한 8~32자</p>
        </div>
        {open ? null : (
          <button type="button" className={`${f.btn} ${f.btnSm}`} onClick={() => setOpen(true)}>
            변경
          </button>
        )}
      </div>
      {open ? (
        <form className={`${m.form} ${m.inlineForm}`} onSubmit={submit} noValidate>
          <Field label="현재 비밀번호" htmlFor="ac-pcur" msg={tried && !cur ? "현재 비밀번호를 입력해 주세요" : undefined} msgTone="err">
            <PasswordInput id="ac-pcur" value={cur} onChange={setCur} autoComplete="current-password" invalid={tried && !cur} />
          </Field>
          <Field label="새 비밀번호" htmlFor="ac-pnw" msg={nwMsg || undefined} msgTone={nwBad ? "err" : "ok"}>
            <PasswordInput id="ac-pnw" value={nw} onChange={setNw} autoComplete="new-password" invalid={nwBad} />
            <PwChecklist value={nw} />
          </Field>
          <Field label="새 비밀번호 확인" htmlFor="ac-pnw2" msg={nw2Msg || undefined} msgTone={nw2Bad ? "err" : "ok"}>
            <PasswordInput id="ac-pnw2" value={nw2} onChange={setNw2} autoComplete="new-password" invalid={nw2Bad} />
          </Field>
          <div className={m.btnRow}>
            <button
              type="button"
              className={f.btn}
              onClick={() => {
                reset();
                setOpen(false);
              }}
            >
              취소
            </button>
            <button type="submit" className={`${f.btn} ${f.btnPrimary}`}>
              변경
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

function EmailChange({ current, toast }: { current: string; toast: Toast }) {
  const [shown, setShown] = useState(current);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [mailErr, setMailErr] = useState("");
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<{ tone: "ok" | "err" | "hint"; text: string } | null>(null);
  const [verified, setVerified] = useState(false);
  const left = useCountdown(verified ? null : sentAt);

  const reset = () => {
    setEmail("");
    setMailErr("");
    setSentAt(null);
    setCode("");
    setCodeMsg(null);
    setVerified(false);
  };
  const send = () => {
    if (!email) return setMailErr("이메일 주소를 입력해 주세요");
    if (!MAIL_RE.test(email)) return setMailErr("이메일 형식이 올바르지 않아요");
    setSentAt(Date.now());
    setCode("");
    setCodeMsg({ tone: "hint", text: "인증번호를 보냈어요 (화면 시연: 실제 메일은 발송되지 않아요). 3분 안에 6자리 숫자를 입력해 주세요" });
  };
  const verify = () => {
    if (left === 0) return setCodeMsg({ tone: "err", text: "인증 시간이 만료됐어요. 인증번호를 다시 받아 주세요" });
    if (!/^\d{6}$/.test(code)) return setCodeMsg({ tone: "err", text: "인증번호 6자리를 입력해 주세요" });
    setVerified(true);
    setCodeMsg({ tone: "ok", text: "새 이메일 인증이 완료됐어요. [변경 완료]를 눌러 주세요" });
  };
  const masked = (e: string) => {
    const [id, dom] = e.split("@");
    return `${id.slice(0, 3)}${"*".repeat(Math.max(1, id.length - 3))}@${dom}`;
  };

  return (
    <div className={m.rowBlock}>
      <div className={m.row}>
        <div className={m.grow}>
          <p className={m.rowLabel}>이메일</p>
          <p className={m.sub}>{shown} · 변경하면 새 이메일로 인증해야 해요</p>
        </div>
        {open ? null : (
          <button type="button" className={`${f.btn} ${f.btnSm}`} onClick={() => setOpen(true)}>
            변경
          </button>
        )}
      </div>
      {open ? (
        <div className={`${m.form} ${m.inlineForm}`}>
          <Field label="새 이메일" htmlFor="ac-em" msg={mailErr || undefined} msgTone="err">
            <div className={f.inputRow}>
              <input
                id="ac-em"
                type="email"
                className={f.input}
                value={email}
                disabled={verified}
                onChange={(e) => {
                  setEmail(e.target.value.trim());
                  setMailErr("");
                }}
                autoComplete="email"
                aria-invalid={mailErr ? true : undefined}
                aria-describedby="ac-em-m"
              />
              <button type="button" className={f.btn} onClick={send} disabled={verified}>
                {sentAt ? "재전송" : "인증번호 받기"}
              </button>
            </div>
          </Field>
          {sentAt ? (
            <Field label="인증번호" htmlFor="ac-code" msg={codeMsg?.text} msgTone={codeMsg?.tone}>
              <div className={f.inputRow}>
                <div className={f.inputWrap}>
                  <input
                    id="ac-code"
                    className={f.input}
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    disabled={verified}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    autoComplete="one-time-code"
                    aria-describedby="ac-code-m"
                  />
                  {left != null && !verified ? <span className={m.timer}>{mmss(left)}</span> : null}
                </div>
                <button type="button" className={f.btn} onClick={verify} disabled={verified}>
                  확인
                </button>
              </div>
            </Field>
          ) : null}
          <div className={m.btnRow}>
            <button
              type="button"
              className={f.btn}
              onClick={() => {
                reset();
                setOpen(false);
              }}
            >
              취소
            </button>
            <button
              type="button"
              className={`${f.btn} ${f.btnPrimary}`}
              disabled={!verified}
              onClick={() => {
                setShown(masked(email));
                reset();
                setOpen(false);
                toast("이메일을 변경했어요 (화면 시연)");
              }}
            >
              변경 완료
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ───────── 회원 탈퇴 ───────── */

export function WithdrawPanel({ data }: { data: MemberData }) {
  const [agree, setAgree] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const posts = data.activity.posts.length;
  const cmts = data.activity.comments.length;

  if (done) {
    return (
      <section className={`${f.card} ${m.doneCard}`} aria-live="polite">
        <span className={`emoji ${m.emptyIcon}`} aria-hidden="true">
          👋
        </span>
        <h2 className={`ds-h6 ${m.cardTitle}`}>탈퇴가 완료됐어요</h2>
        <p className={m.sub}>그동안 이용해 주셔서 감사합니다. (화면 시연 · 실제 계정은 그대로예요)</p>
        <Link href="/" className={`${f.btn} ${f.btnPrimary}`}>
          홈으로
        </Link>
      </section>
    );
  }

  const rows: [string, string][] = [
    ["보유 포인트", `${fmt(data.held)}P가 즉시 소멸돼요`],
    ["미니게임 기록 · 랭킹", "삭제돼요"],
    ["즐겨찾기 · 내 활동", "삭제돼요"],
    ["SOOP 연동 정보", "삭제돼요"],
    ["작성한 글 · 댓글", `삭제되지 않고 '탈퇴한 회원'으로 표시되어 남아요 (글 ${posts}개 · 댓글 ${cmts}개). 남기고 싶지 않은 글 · 댓글은 탈퇴 전에 직접 삭제할 수 있어요`],
    ["탈퇴한 정보", "화면에서는 복구 · 조회할 수 없어요"],
  ];

  return (
    <section className={f.card} aria-labelledby="wd-title">
      <h2 id="wd-title" className={`ds-h6 ${m.cardTitle}`}>
        정말로 탈퇴하시겠습니까?
      </h2>
      <p className={m.warnBox}>탈퇴 후 24시간 동안은 재가입이 불가능합니다. 탈퇴하면 되돌릴 수 없어요. 탈퇴한 계정과 정보는 다시 살릴 수 없어요.</p>
      <h3 className={m.subTitle}>탈퇴하면 이렇게 돼요</h3>
      <dl className={m.wdList}>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <form
        className={`${m.form} ${m.narrowForm}`}
        onSubmit={(e) => {
          e.preventDefault();
          if (!agree) return setErr("탈퇴 안내를 확인하고 동의해 주세요");
          if (!pw) return setErr("비밀번호를 입력해 주세요");
          setConfirm(true);
        }}
        noValidate
      >
        <label className={f.check}>
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => {
              setAgree(e.target.checked);
              setErr("");
            }}
          />
          위 내용을 확인했으며 탈퇴에 동의합니다
        </label>
        <Field label="비밀번호 확인" htmlFor="wd-pw" msg={err || undefined} msgTone="err">
          <PasswordInput
            id="wd-pw"
            value={pw}
            onChange={(v) => {
              setPw(v);
              setErr("");
            }}
            autoComplete="current-password"
            invalid={!!err && !pw}
          />
        </Field>
        <div className={m.btnRow}>
          <Link href="/me/account" className={f.btn}>
            취소
          </Link>
          <button type="submit" className={`${f.btn} ${f.btnDanger}`}>
            탈퇴하기
          </button>
        </div>
      </form>

      <Modal
        open={confirm}
        title="탈퇴할까요?"
        onClose={() => setConfirm(false)}
        actions={
          <>
            <button type="button" className={f.btn} onClick={() => setConfirm(false)}>
              취소
            </button>
            <button
              type="button"
              className={`${f.btn} ${f.btnDanger}`}
              onClick={() => {
                setConfirm(false);
                setPw("");
                setDone(true);
              }}
            >
              탈퇴하기
            </button>
          </>
        }
      >
        <p>보유 포인트 {fmt(data.held)}P가 소멸되고 되돌릴 수 없어요.</p>
        <p className={f.fine}>화면 시연이라 실제로 탈퇴되지는 않아요.</p>
      </Modal>
    </section>
  );
}
