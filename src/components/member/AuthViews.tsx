"use client";

/**
 * 로그인 · 아이디 찾기 · 비밀번호 찾기 화면 (서버 없음, 화면 시연)
 * 비밀번호는 type=password 칸으로만 받고 어디에도 저장하지 않는다.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { Field, MAIL_RE, PasswordInput, mmss, useCountdown, useToast } from "./feedback";
import f from "./form.module.css";
import a from "./auth.module.css";

/* ───────── 공통 틀 ───────── */

export function AuthShell({ title, desc, wide, children }: { title: string; desc?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <div className={a.page}>
      <section className={wide ? `${a.card} ${a.wide}` : a.card} aria-labelledby="auth-title">
        <h1 id="auth-title" className={`ds-h5 ${a.title}`}>
          {title}
        </h1>
        {desc ? <p className={a.desc}>{desc}</p> : null}
        {children}
      </section>
    </div>
  );
}

const LINKS = [
  { key: "login", href: "/login", label: "로그인" },
  { key: "id", href: "/login/find-id", label: "아이디 찾기" },
  { key: "pw", href: "/login/reset", label: "비밀번호 찾기" },
  { key: "signup", href: "/signup", label: "회원가입" },
] as const;

export function AuthLinks({ current }: { current: (typeof LINKS)[number]["key"] }) {
  return (
    <nav className={a.links} aria-label="계정 메뉴">
      {LINKS.filter((l) => l.key !== current).map((l, i) => (
        <span key={l.key} className={a.linkItem}>
          {i > 0 ? (
            <span className={a.dot} aria-hidden="true">
              ·
            </span>
          ) : null}
          <Link href={l.href}>{l.label}</Link>
        </span>
      ))}
    </nav>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className={a.demo}>
      <span className={f.demoNote}>화면 시연</span>
      <span>{children}</span>
    </p>
  );
}

/* ───────── 로그인 ───────── */

export function LoginView() {
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const { toast, toastNode } = useToast();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!id.trim() || !pw) return;
    setPw("");
    setDone(id.trim());
  };

  if (done) {
    return (
      <AuthShell title="로그인했어요" desc={`${done}님, 다시 만나서 반가워요.`}>
        <div className={a.doneIcon} aria-hidden="true">
          <span className="emoji">👋</span>
        </div>
        <div className={a.stackBtns}>
          <Link href="/" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock}`}>
            홈으로
          </Link>
          <Link href="/me/summary" className={`${f.btn} ${f.btnBlock}`}>
            내 정보
          </Link>
        </div>
        <DemoNote>실제 인증 없이 화면만 바뀌었어요. 상단 메뉴는 원래부터 더미 회원으로 로그인된 상태예요.</DemoNote>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="로그인" desc="풍투데이 계정으로 로그인해 주세요">
      <form className={a.form} onSubmit={submit} noValidate>
        <Field label="아이디" htmlFor="lg-id" msg={tried && !id.trim() ? "아이디를 입력해 주세요" : undefined} msgTone="err">
          <input
            id="lg-id"
            className={f.input}
            value={id}
            onChange={(e) => setId(e.target.value)}
            autoComplete="username"
            maxLength={15}
            aria-invalid={tried && !id.trim() ? true : undefined}
            aria-describedby="lg-id-m"
          />
        </Field>
        <Field label="비밀번호" htmlFor="lg-pw" msg={tried && !pw ? "비밀번호를 입력해 주세요" : undefined} msgTone="err">
          <PasswordInput id="lg-pw" value={pw} onChange={setPw} autoComplete="current-password" invalid={tried && !pw} />
        </Field>
        <button type="submit" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock} ${a.big}`}>
          로그인
        </button>
      </form>
      <AuthLinks current="login" />

      <div className={a.divider}>
        <span>간편 로그인</span>
      </div>
      <div className={a.social}>
        {["카카오", "네이버", "구글"].map((n) => (
          <button key={n} type="button" className={`${f.btn} ${f.btnGhost} ${f.btnBlock}`} onClick={() => toast("간편 로그인은 준비 중이에요")}>
            {n}로 계속하기
          </button>
        ))}
      </div>
      <DemoNote>실제 인증 · 서버 연결 없이 화면만 동작해요. 아이디와 비밀번호를 아무거나 넣으면 로그인 완료 화면이 보여요. 입력한 값은 저장하지 않아요.</DemoNote>
      {toastNode}
    </AuthShell>
  );
}

/* ───────── 이메일 인증 공통 (아이디 찾기) ───────── */

function useEmailCode() {
  const [email, setEmail] = useState("");
  const [mailErr, setMailErr] = useState("");
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<{ tone: "ok" | "err" | "hint"; text: string } | null>(null);
  const [verified, setVerified] = useState(false);
  const left = useCountdown(verified ? null : sentAt);

  useEffect(() => {
    if (left === 0 && !verified) setCodeMsg({ tone: "err", text: "인증 시간이 만료됐어요. 인증번호를 다시 받아 주세요" });
  }, [left, verified]);

  const send = () => {
    if (!email) return setMailErr("이메일 주소를 입력해 주세요");
    if (!MAIL_RE.test(email)) return setMailErr("이메일 형식이 올바르지 않아요");
    setMailErr("");
    setSentAt(Date.now());
    setCode("");
    setCodeMsg({ tone: "hint", text: "인증번호를 보냈어요 (화면 시연: 실제 메일은 발송되지 않아요). 3분 안에 6자리 숫자를 입력해 주세요" });
  };
  const verify = () => {
    if (left === 0) return setCodeMsg({ tone: "err", text: "인증 시간이 만료됐어요. 인증번호를 다시 받아 주세요" });
    if (!/^\d{6}$/.test(code)) return setCodeMsg({ tone: "err", text: "인증번호 6자리를 입력해 주세요" });
    setVerified(true);
    setCodeMsg({ tone: "ok", text: "이메일 인증이 완료됐어요" });
  };
  const reset = () => {
    setEmail("");
    setMailErr("");
    setSentAt(null);
    setCode("");
    setCodeMsg(null);
    setVerified(false);
  };
  return { email, setEmail, mailErr, setMailErr, sentAt, code, setCode, codeMsg, verified, left, send, verify, reset };
}

export type EmailCode = ReturnType<typeof useEmailCode>;
export { useEmailCode };

/** 이메일 + 인증번호 칸 */
export function EmailCodeFields({ ec, idPrefix, label = "이메일" }: { ec: EmailCode; idPrefix: string; label?: string }) {
  return (
    <>
      <Field label={label} htmlFor={`${idPrefix}-em`} required msg={ec.mailErr || undefined} msgTone="err">
        <div className={f.inputRow}>
          <input
            id={`${idPrefix}-em`}
            type="email"
            className={f.input}
            value={ec.email}
            disabled={ec.verified}
            onChange={(e) => {
              ec.setEmail(e.target.value.trim());
              ec.setMailErr("");
            }}
            autoComplete="email"
            aria-invalid={ec.mailErr ? true : undefined}
            aria-describedby={`${idPrefix}-em-m`}
          />
          <button type="button" className={f.btn} onClick={ec.send} disabled={ec.verified || !ec.email}>
            {ec.sentAt ? "재전송" : "인증번호 받기"}
          </button>
        </div>
      </Field>
      {ec.sentAt ? (
        <Field label="인증번호" htmlFor={`${idPrefix}-code`} msg={ec.codeMsg?.text} msgTone={ec.codeMsg?.tone}>
          <div className={f.inputRow}>
            <div className={f.inputWrap}>
              <input
                id={`${idPrefix}-code`}
                className={f.input}
                inputMode="numeric"
                maxLength={6}
                value={ec.code}
                disabled={ec.verified}
                onChange={(e) => ec.setCode(e.target.value.replace(/\D/g, ""))}
                autoComplete="one-time-code"
                aria-describedby={`${idPrefix}-code-m`}
              />
              {ec.left != null && !ec.verified ? <span className={a.timer}>{mmss(ec.left)}</span> : null}
            </div>
            <button type="button" className={f.btn} onClick={ec.verify} disabled={ec.verified}>
              확인
            </button>
          </div>
        </Field>
      ) : null}
    </>
  );
}

/* ───────── 아이디 찾기 ───────── */

export function FindIdView() {
  const ec = useEmailCode();
  const [found, setFound] = useState<"yes" | "no" | null>(null);

  if (found) {
    return (
      <AuthShell title="아이디 찾기">
        {found === "yes" ? (
          <div className={a.result}>
            <p className={a.resultTitle}>아이디를 찾았어요</p>
            <p className={a.resultText}>
              가입된 아이디는 <b>poo********</b> 입니다
            </p>
            <div className={a.stackBtns}>
              <Link href="/login" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock}`}>
                로그인
              </Link>
              <Link href="/login/reset" className={`${f.btn} ${f.btnBlock}`}>
                비밀번호 찾기
              </Link>
            </div>
          </div>
        ) : (
          <div className={a.result}>
            <p className={a.resultTitle}>가입된 계정이 없어요</p>
            <p className={a.resultText}>해당 이메일로 가입된 계정이 없어요</p>
            <div className={a.stackBtns}>
              <Link href="/signup" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock}`}>
                회원가입
              </Link>
              <button
                type="button"
                className={`${f.btn} ${f.btnBlock}`}
                onClick={() => {
                  ec.reset();
                  setFound(null);
                }}
              >
                다른 이메일로 찾기
              </button>
            </div>
          </div>
        )}
        <DemoNote>이메일 앞부분이 “none”이면 “가입된 계정이 없어요” 화면을, 그 밖에는 예시 아이디를 보여 줘요.</DemoNote>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="아이디 찾기" desc="가입할 때 사용한 이메일로 인증하면 아이디를 알려드려요.">
      <div className={a.form}>
        <EmailCodeFields ec={ec} idPrefix="fi" />
        <button
          type="button"
          className={`${f.btn} ${f.btnPrimary} ${f.btnBlock} ${a.big}`}
          disabled={!ec.verified}
          onClick={() => setFound(ec.email.toLowerCase().startsWith("none") ? "no" : "yes")}
        >
          아이디 찾기
        </button>
      </div>
      <AuthLinks current="id" />
      <DemoNote>실제 메일은 발송되지 않아요. 인증번호는 아무 숫자 6자리나 넣으면 확인돼요.</DemoNote>
    </AuthShell>
  );
}

/* ───────── 비밀번호 찾기 ───────── */

export function ResetView() {
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sentAt, setSentAt] = useState<number | null>(null);
  const cool = useCountdown(sentAt, 60);
  const { toast, toastNode } = useToast();

  const idErr = tried && !id.trim() ? "아이디를 입력해 주세요" : "";
  const emErr = !tried ? "" : !email ? "이메일 주소를 입력해 주세요" : !MAIL_RE.test(email) ? "이메일 형식이 올바르지 않아요" : "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!id.trim() || !email || !MAIL_RE.test(email)) return;
    setSentAt(Date.now());
  };

  if (sentAt) {
    return (
      <AuthShell title="메일을 보냈어요" desc="입력한 정보가 맞다면 이메일로 재설정 링크를 보냈어요. 30분 안에 확인해 주세요.">
        <div className={a.doneIcon} aria-hidden="true">
          <span className="emoji">✉️</span>
        </div>
        <div className={a.stackBtns}>
          <button
            type="button"
            className={`${f.btn} ${f.btnPrimary} ${f.btnBlock}`}
            disabled={(cool ?? 0) > 0}
            onClick={() => {
              setSentAt(Date.now());
              toast("입력한 정보가 맞다면 메일을 다시 보냈어요");
            }}
          >
            {(cool ?? 0) > 0 ? `메일 다시 보내기 (${cool}초)` : "메일 다시 보내기"}
          </button>
          <button
            type="button"
            className={`${f.btn} ${f.btnBlock}`}
            onClick={() => {
              setSentAt(null);
              setTried(false);
            }}
          >
            입력 정보 다시 쓰기
          </button>
        </div>
        <AuthLinks current="pw" />
        <DemoNote>실제 메일은 발송되지 않아요. 가입 여부를 알 수 없도록 항상 같은 안내가 나와요.</DemoNote>
        {toastNode}
      </AuthShell>
    );
  }

  return (
    <AuthShell title="비밀번호 찾기" desc="가입한 아이디와 이메일을 입력하면 비밀번호 재설정 링크를 보내드려요.">
      <form className={a.form} onSubmit={submit} noValidate>
        <Field label="아이디" htmlFor="rq-id" msg={idErr || undefined} msgTone="err">
          <input
            id="rq-id"
            className={f.input}
            value={id}
            onChange={(e) => setId(e.target.value)}
            autoComplete="username"
            maxLength={15}
            aria-invalid={idErr ? true : undefined}
            aria-describedby="rq-id-m"
          />
        </Field>
        <Field label="이메일" htmlFor="rq-em" msg={emErr || undefined} msgTone="err">
          <input
            id="rq-em"
            type="email"
            className={f.input}
            value={email}
            onChange={(e) => setEmail(e.target.value.trim())}
            autoComplete="email"
            aria-invalid={emErr ? true : undefined}
            aria-describedby="rq-em-m"
          />
        </Field>
        <button type="submit" className={`${f.btn} ${f.btnPrimary} ${f.btnBlock} ${a.big}`}>
          재설정 메일 보내기
        </button>
      </form>
      <AuthLinks current="pw" />
      {toastNode}
    </AuthShell>
  );
}
