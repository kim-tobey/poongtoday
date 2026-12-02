"use client";

/**
 * 회원가입 — 약관 동의 → 기본 정보 등록 → 가입 완료 (화면 시연, 서버 없음)
 * 아이디 · 닉네임 중복 확인과 이메일 인증은 화면 안에서만 흉내 낸다.
 */
import { useState } from "react";
import Link from "@/components/ui/AppLink";
import GradeEmblem from "@/components/ui/GradeEmblem";
import { AuthShell, DemoNote, EmailCodeFields, useEmailCode } from "./AuthViews";
import { Field, PasswordInput, PwChecklist, pwOk } from "./feedback";
import f from "./form.module.css";
import a from "./auth.module.css";

type AgreeKey = "terms" | "privacy" | "age";

const TERMS: { key: AgreeKey; title: string; href?: string; summary: string[] }[] = [
  {
    key: "terms",
    title: "이용약관 동의",
    href: "/terms",
    summary: [
      "서비스 범위: 방송 데이터 · 랭킹 · 통계, 커뮤니티, 알림, 포인트, 미니게임(beta).",
      "방송 데이터는 SOOP · 유튜브 · 치지직 · 펀네이션의 공개 데이터를 집계한 참고용 정보예요. 공식 수치와 다를 수 있어요.",
      "만 14세 이상, 정확한 정보로 가입하고 이메일 인증이 필요해요. 계정 판매 · 대여 · 양도는 금지예요.",
      "포인트는 적립일부터 365일이 지나면 소멸하고, 현금 환급 · 양도는 할 수 없어요.",
      "탈퇴하면 즉시 처리되고 되돌릴 수 없어요. 24시간 동안 같은 이메일로 재가입할 수 없어요.",
    ],
  },
  {
    key: "privacy",
    title: "개인정보 수집 · 이용 동의",
    href: "/privacy",
    summary: [
      "수집 항목: 아이디, 비밀번호(암호화), 닉네임, 이메일.",
      "이용 목적: 회원 식별, 아이디 · 비밀번호 찾기, 서비스 안내, 부정 이용 방지.",
      "보유 기간: 탈퇴할 때까지 (법령에 따라 보관이 필요한 정보는 정해진 기간 동안).",
    ],
  },
  {
    key: "age",
    title: "만 14세 이상입니다",
    summary: ["만 14세 미만은 풍투데이에 가입할 수 없어요."],
  },
];

const STEPS = ["약관 동의", "기본 정보 등록", "가입 완료"];

/** 화면 시연용 "이미 쓰는" 아이디 · 닉네임 */
const TAKEN_IDS = ["admin", "poongtouser", "poongtoday"];
const TAKEN_NICKS = ["김일주", "운영팀", "하늘토끼"];

const ID_RE = /^[A-Za-z0-9]{3,15}$/;
const NICK_RE = /^[가-힣A-Za-z0-9]{2,10}$/;

export default function SignupView() {
  const [step, setStep] = useState(1);
  const [agree, setAgree] = useState<Record<AgreeKey, boolean>>({ terms: false, privacy: false, age: false });
  const [openTerm, setOpenTerm] = useState<AgreeKey | null>(null);

  const [id, setId] = useState("");
  const [idOk, setIdOk] = useState<string | null>(null);
  const [idTaken, setIdTaken] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [nick, setNick] = useState("");
  const [nickOk, setNickOk] = useState<string | null>(null);
  const [nickTaken, setNickTaken] = useState(false);
  const ec = useEmailCode();
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<{ id: string; nick: string } | null>(null);

  const all = agree.terms && agree.privacy && agree.age;
  const nAgree = Object.values(agree).filter(Boolean).length;

  /* 아이디 */
  const idState: [string, "ok" | "err" | "hint"] = !id
    ? [tried ? "아이디를 입력해 주세요" : "영문, 숫자 3~15자로 입력해 주세요", tried ? "err" : "hint"]
    : /[^A-Za-z0-9]/.test(id)
      ? ["영문과 숫자만 입력할 수 있어요 (공백 · 특수문자 불가)", "err"]
      : id.length < 3
        ? ["아이디는 3자 이상 입력해 주세요", "err"]
        : idTaken
          ? ["이미 사용 중인 아이디예요", "err"]
          : idOk === id.toLowerCase()
            ? ["사용 가능한 아이디예요", "ok"]
            : ["중복 확인을 눌러 주세요", tried ? "err" : "hint"];

  /* 닉네임 */
  const nickState: [string, "ok" | "err" | "hint"] = !nick
    ? [tried ? "닉네임을 입력해 주세요" : "한글 · 영문 · 숫자 2~10자 (공백 · 특수문자 불가)", tried ? "err" : "hint"]
    : !/^[가-힣A-Za-z0-9]*$/.test(nick)
      ? ["한글 · 영문 · 숫자만 입력할 수 있어요 (공백 · 특수문자 · 자음/모음만 불가)", "err"]
      : nick.length < 2
        ? ["닉네임은 2자 이상 입력해 주세요", "err"]
        : nickTaken
          ? ["이미 사용 중인 닉네임이에요", "err"]
          : nickOk === nick.toLowerCase()
            ? ["사용 가능한 닉네임이에요", "ok"]
            : ["중복 확인을 눌러 주세요", tried ? "err" : "hint"];

  const pwMsg: [string, "ok" | "err"] | null = !pw
    ? tried
      ? ["비밀번호를 입력해 주세요", "err"]
      : null
    : /\s/.test(pw)
      ? ["공백은 사용할 수 없어요", "err"]
      : !pwOk(pw)
        ? ["영문 · 숫자 · 특수문자를 모두 포함해 8자 이상 입력해 주세요", "err"]
        : ["사용할 수 있는 비밀번호예요", "ok"];
  const pw2Msg: [string, "ok" | "err"] | null = !pw2
    ? tried
      ? ["비밀번호를 한 번 더 입력해 주세요", "err"]
      : null
    : pw2 !== pw
      ? ["비밀번호가 일치하지 않아요", "err"]
      : ["비밀번호가 일치해요", "ok"];

  const missing: string[] = [];
  if (idOk !== id.toLowerCase() || !ID_RE.test(id)) missing.push("아이디 중복 확인");
  if (!pwOk(pw)) missing.push("비밀번호 규칙");
  if (!pw2 || pw2 !== pw) missing.push("비밀번호 확인");
  if (nickOk !== nick.toLowerCase() || !NICK_RE.test(nick)) missing.push("닉네임 중복 확인");
  if (!ec.verified) missing.push("이메일 인증");

  const finish = () => {
    setTried(true);
    if (missing.length) return;
    setPw("");
    setPw2("");
    setDone({ id, nick });
    setStep(3);
    window.scrollTo({ top: 0 });
  };

  return (
    <AuthShell title="회원가입" wide>
      <ol className={a.steps} aria-label="가입 단계">
        {STEPS.map((t, i) => {
          const n = i + 1;
          const cls = n === step ? a.stepOn : n < step ? a.stepDone : "";
          return (
            <li key={t} className={`${a.step} ${cls}`} aria-current={n === step ? "step" : undefined}>
              <span className={a.stepNum}>{n < step ? "✓" : n}</span>
              {t}
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <div className={a.form}>
          <div>
            <p className={a.stepTitle}>약관에 동의해 주세요</p>
            <p className={a.stepDesc}>서비스 이용을 위해 아래 필수 항목에 모두 동의가 필요해요.</p>
          </div>
          <label className={`${f.check} ${a.allAgree}`}>
            <input
              type="checkbox"
              checked={all}
              onChange={(e) => setAgree({ terms: e.target.checked, privacy: e.target.checked, age: e.target.checked })}
            />
            <span>
              <b>전체 동의</b>
              <small>필수 약관 3개에 모두 동의합니다</small>
            </span>
          </label>
          <ul className={a.terms}>
            {TERMS.map((t) => (
              <li key={t.key} className={a.term}>
                <div className={a.termRow}>
                  <label className={f.check}>
                    <input type="checkbox" checked={agree[t.key]} onChange={(e) => setAgree((g) => ({ ...g, [t.key]: e.target.checked }))} />
                    <span>
                      <span className={a.reqTag}>[필수]</span> {t.title}
                    </span>
                  </label>
                  <button
                    type="button"
                    className={a.view}
                    aria-expanded={openTerm === t.key}
                    aria-controls={`term-${t.key}`}
                    onClick={() => setOpenTerm((o) => (o === t.key ? null : t.key))}
                  >
                    {openTerm === t.key ? "접기" : "내용 보기"}
                  </button>
                </div>
                {openTerm === t.key ? (
                  <div id={`term-${t.key}`} className={a.termBody}>
                    <ul>
                      {t.summary.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    {t.href ? (
                      <Link href={t.href} className={a.termLink}>
                        전문 보기 ›
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
          <p className={`${f.msg} ${all ? f.msg_ok : f.msg_hint}`} aria-live="polite">
            {all ? "필수 약관에 모두 동의했어요" : `필수 약관 ${nAgree}/3 동의 · 모두 동의해야 다음으로 넘어갈 수 있어요`}
          </p>
          <div className={a.btnRow}>
            <Link href="/login" className={f.btn}>
              취소
            </Link>
            <button type="button" className={`${f.btn} ${f.btnPrimary}`} disabled={!all} onClick={() => setStep(2)}>
              다음
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <form
          className={a.form}
          onSubmit={(e) => {
            e.preventDefault();
            finish();
          }}
          noValidate
        >
          <div>
            <p className={a.stepTitle}>기본 정보를 입력해 주세요</p>
            <p className={a.stepDesc}>모든 항목이 필수예요. 아이디 · 닉네임은 중복 확인, 이메일은 인증이 필요해요.</p>
          </div>

          <Field label="아이디" htmlFor="su-id" required msg={idState[0]} msgTone={idState[1]}>
            <div className={f.inputRow}>
              <input
                id="su-id"
                className={f.input}
                value={id}
                maxLength={15}
                onChange={(e) => {
                  setId(e.target.value);
                  setIdTaken(false);
                }}
                autoComplete="username"
                aria-invalid={idState[1] === "err" || undefined}
                aria-describedby="su-id-m"
              />
              <button
                type="button"
                className={f.btn}
                disabled={!ID_RE.test(id) || idOk === id.toLowerCase()}
                onClick={() => {
                  const taken = TAKEN_IDS.includes(id.toLowerCase());
                  setIdTaken(taken);
                  setIdOk(taken ? null : id.toLowerCase());
                }}
              >
                {idOk === id.toLowerCase() && id ? "확인 완료" : "중복 확인"}
              </button>
            </div>
          </Field>

          <Field label="비밀번호" htmlFor="su-pw" required msg={pwMsg?.[0]} msgTone={pwMsg?.[1]}>
            <PasswordInput id="su-pw" value={pw} onChange={setPw} autoComplete="new-password" invalid={pwMsg?.[1] === "err"} />
            <PwChecklist value={pw} />
          </Field>

          <Field label="비밀번호 확인" htmlFor="su-pw2" required msg={pw2Msg?.[0]} msgTone={pw2Msg?.[1]}>
            <PasswordInput id="su-pw2" value={pw2} onChange={setPw2} autoComplete="new-password" invalid={pw2Msg?.[1] === "err"} />
          </Field>

          <Field label="닉네임" htmlFor="su-nick" required msg={nickState[0]} msgTone={nickState[1]}>
            <div className={f.inputRow}>
              <input
                id="su-nick"
                className={f.input}
                value={nick}
                maxLength={10}
                onChange={(e) => {
                  setNick(e.target.value);
                  setNickTaken(false);
                }}
                autoComplete="nickname"
                aria-invalid={nickState[1] === "err" || undefined}
                aria-describedby="su-nick-m"
              />
              <button
                type="button"
                className={f.btn}
                disabled={!NICK_RE.test(nick) || nickOk === nick.toLowerCase()}
                onClick={() => {
                  const taken = TAKEN_NICKS.includes(nick);
                  setNickTaken(taken);
                  setNickOk(taken ? null : nick.toLowerCase());
                }}
              >
                {nickOk === nick.toLowerCase() && nick ? "확인 완료" : "중복 확인"}
              </button>
            </div>
          </Field>

          <EmailCodeFields ec={ec} idPrefix="su" label="이메일 주소" />
          <p className={f.fine}>이메일은 인증 후 아이디 · 비밀번호 찾기와 변경에 사용돼요.</p>

          {tried && missing.length ? (
            <p className={`${f.msg} ${f.msg_err}`} role="alert">
              아직 남은 항목: {missing.join(", ")}
            </p>
          ) : null}

          <div className={a.btnRow}>
            <button type="button" className={f.btn} onClick={() => setStep(1)}>
              이전
            </button>
            <button type="submit" className={`${f.btn} ${f.btnPrimary}`}>
              가입 완료
            </button>
          </div>
          <DemoNote>
            실제로 가입되지 않아요. 중복 확인에서 admin · poongtouser 아이디와 김일주 · 운영팀 닉네임은 “사용 중”으로 나와요. 인증번호는 아무 숫자 6자리나 넣으면 확인돼요.
          </DemoNote>
        </form>
      ) : null}

      {step === 3 && done ? (
        <div className={a.result} aria-live="polite">
          <div className={a.doneIcon} aria-hidden="true">
            <span className="emoji">🎉</span>
          </div>
          <p className={a.resultTitle}>가입이 완료됐어요</p>
          <p className={a.resultText}>
            <b>{done.nick}</b> 님, 풍투데이에 오신 걸 환영해요!
          </p>
          <p className={a.badge}>
            <GradeEmblem level={1} size={24} showNumber={false} />
            {done.nick} · Lv.1 · 보유 포인트 0P · @{done.id}
          </p>
          <p className={a.stepDesc}>출석체크와 커뮤니티 활동으로 포인트를 모아 보세요.</p>
          <div className={a.btnRow}>
            <Link href="/login" className={`${f.btn} ${f.btnPrimary}`}>
              로그인하고 시작하기
            </Link>
            <Link href="/" className={f.btn}>
              홈으로
            </Link>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}
