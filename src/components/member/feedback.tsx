"use client";

/**
 * 회원 · 상점 · 미니게임 화면이 함께 쓰는 작은 부품
 * - 토스트(화면 안 안내, 브라우저 alert 대신) · 확인 창(<dialog>) · 스위치 · 입력 칸 · 비밀번호 칸
 * 서버가 없으므로 모든 "완료"는 화면 상태로만 보여 준다.
 */
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import f from "./form.module.css";

/* ───────── 토스트 ───────── */

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg((m) => ({ text, n: (m?.n ?? 0) + 1 }));
    timer.current = setTimeout(() => setMsg(null), 2800);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const node = (
    <div className={f.toastWrap} role="status" aria-live="polite">
      {msg ? (
        <div key={msg.n} className={f.toast}>
          {msg.text}
        </div>
      ) : null}
    </div>
  );
  return { toast: show, toastNode: node };
}

/* ───────── 확인 창 ───────── */

export function Modal({
  open,
  title,
  onClose,
  children,
  actions,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId().replace(/:/g, "");
  /** open 값이 바뀌어서 닫는 중 (이때 나는 close 이벤트는 onClose 로 보내지 않는다) */
  const closingByProp = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    } else if (!open && d.open) {
      closingByProp.current = true;
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={f.modal}
      aria-labelledby={`${id}-t`}
      onClose={() => {
        if (closingByProp.current) {
          closingByProp.current = false;
          return;
        }
        onClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // 바깥(배경) 누르면 닫기
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className={f.modalBox}>
          <div className={f.modalHead}>
            <h2 id={`${id}-t`} className={f.modalTitle}>
              {title}
            </h2>
            <button type="button" className={f.modalX} onClick={onClose} aria-label="닫기">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className={f.modalBody}>{children}</div>
          {actions ? <div className={f.modalFoot}>{actions}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}

/* ───────── 스위치 ───────── */

export function Switch({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={f.switchRow}>
      <div className={f.switchText}>
        <span id={`${id}-l`} className={f.switchLabel}>
          {label}
        </span>
        {desc ? (
          <span id={`${id}-d`} className={f.switchDesc}>
            {desc}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={desc ? `${id}-d` : undefined}
        className={checked ? `${f.switch} ${f.switchOn}` : f.switch}
        onClick={() => onChange(!checked)}
      >
        <span className={f.switchKnob} aria-hidden="true" />
      </button>
    </div>
  );
}

/* ───────── 입력 칸 ───────── */

export type MsgTone = "ok" | "err" | "hint";

export function Field({
  label,
  htmlFor,
  required,
  msg,
  msgTone = "hint",
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  msg?: ReactNode;
  msgTone?: MsgTone;
  children: ReactNode;
}) {
  return (
    <div className={f.field}>
      <label htmlFor={htmlFor} className={f.label}>
        {label}
        {required ? <span className={f.req}>필수</span> : null}
      </label>
      {children}
      {msg ? (
        <p id={`${htmlFor}-m`} className={`${f.msg} ${f[`msg_${msgTone}`]}`} aria-live="polite">
          {msg}
        </p>
      ) : null}
    </div>
  );
}

/**
 * 비밀번호 칸 — type=password, 값은 부모 상태로만 들고 저장하지 않는다.
 * 눈 버튼으로 보이기/숨기기.
 */
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  invalid,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className={f.inputWrap}>
      <input
        id={id}
        className={f.input}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-m`}
        disabled={disabled}
        maxLength={32}
      />
      <button
        type="button"
        className={f.eye}
        aria-label={show ? "비밀번호 숨기기" : "비밀번호 표시"}
        aria-pressed={show}
        onClick={() => setShow((s) => !s)}
        disabled={disabled}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {show ? null : <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

/** 비밀번호 규칙: 8자 이상 · 영문 · 숫자 · 특수문자 (공백 불가) */
export function pwRules(v: string) {
  return {
    len: v.length >= 8,
    alpha: /[A-Za-z]/.test(v),
    digit: /\d/.test(v),
    special: /[^A-Za-z0-9\s]/.test(v),
    noSpace: !/\s/.test(v),
  };
}

export function pwOk(v: string) {
  const r = pwRules(v);
  return r.len && r.alpha && r.digit && r.special && r.noSpace;
}

export function PwChecklist({ value }: { value: string }) {
  const r = pwRules(value);
  const items: [boolean, string][] = [
    [r.len, "8자 이상"],
    [r.alpha, "영문 포함"],
    [r.digit, "숫자 포함"],
    [r.special, "특수문자 포함"],
  ];
  return (
    <ul className={f.checklist} aria-label="비밀번호 규칙">
      {items.map(([ok, t]) => (
        <li key={t} className={ok ? f.checkOk : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {t}
          <span className="sr-only">{ok ? " 충족" : " 미충족"}</span>
        </li>
      ))}
    </ul>
  );
}

export const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** 인증번호 3분 타이머 — 시작 시각(ms)을 받아 남은 초 */
export function useCountdown(startedAt: number | null, seconds = 180) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt == null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt]);
  if (startedAt == null) return null;
  return Math.min(seconds, Math.max(0, seconds - Math.floor((now - startedAt) / 1000)));
}

export function mmss(sec: number) {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

export { f as formStyles };
