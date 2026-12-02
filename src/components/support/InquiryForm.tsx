"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "@/components/ui/AppLink";
import { EmptyState, Icon, PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import { INQUIRY_RULES as R, INQUIRY_TYPES, type InquiryType } from "@/data/support";
import { fmt } from "@/lib/format";
import { TYPE_ICON } from "./typeIcon";
import SupportNav from "./SupportNav";
import styles from "./support.module.css";

type Errors = Partial<Record<"title" | "body" | "mail" | "agree", string>>;

const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** 문의하기 — 유형 6종 선택 + 제목 · 내용 · 답변 이메일 · 동의. 실제 전송 없이 접수 완료 화면만 보여 준다. */
export default function InquiryForm() {
  const [type, setType] = useState<InquiryType>("bug");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mail, setMail] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [doneNo, setDoneNo] = useState<string | null>(null);
  const refs = {
    title: useRef<HTMLInputElement>(null),
    body: useRef<HTMLTextAreaElement>(null),
    mail: useRef<HTMLInputElement>(null),
    agree: useRef<HTMLInputElement>(null),
  };

  // 고객센터에서 유형을 골라 들어오면 (?type=) 미리 선택
  useEffect(() => {
    try {
      const t = new URLSearchParams(window.location.search).get("type");
      if (t && INQUIRY_TYPES.some((x) => x.key === t)) setType(t as InquiryType);
    } catch {
      /* 쿼리를 읽을 수 없으면 기본 유형 */
    }
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    const b = body.trim();
    const m = mail.trim();
    const next: Errors = {};
    if (t.length < R.titleMin) next.title = `제목을 ${R.titleMin}자 이상 입력해 주세요.`;
    if (b.length < R.bodyMin) next.body = `내용을 ${R.bodyMin}자 이상 입력해 주세요.`;
    if (!MAIL_RE.test(m)) next.mail = "올바른 이메일 주소를 입력해 주세요.";
    if (!agree) next.agree = "이메일 수집·이용에 동의해 주세요.";
    setErrors(next);
    const first = (["title", "body", "mail", "agree"] as const).find((k) => next[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setDoneNo("Q20261130-003");
    window.scrollTo({ top: 0 });
  };

  const reset = () => {
    setTitle("");
    setBody("");
    setMail("");
    setAgree(false);
    setErrors({});
    setDoneNo(null);
  };

  if (doneNo) {
    const label = INQUIRY_TYPES.find((x) => x.key === type)?.label;
    return (
      <>
        <SupportNav current="/support/inquiry" />
        <PageHead eyebrow="SUPPORT" title="문의가 접수됐어요" />
        <div className={styles.done}>
          <EmptyState
            icon={<Icon name="check" />}
            title={`접수번호 ${doneNo}`}
            desc={`${label} · 영업일 기준 7일 이내에 입력하신 이메일로 답변드릴게요. (예시 · 실제로는 전송되지 않았어요)`}
          >
            <Link href="/support" className={`${ms.btn} ${ms.btnPrimary}`}>
              고객센터로
            </Link>
            <button type="button" className={ms.btn} onClick={reset}>
              새 문의 쓰기
            </button>
          </EmptyState>
        </div>
      </>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`iq-${k}-err`} className={ms.error} role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <>
      <SupportNav current="/support/inquiry" />
      <PageHead eyebrow="SUPPORT" title="문의하기" desc="유형을 골라 문의를 남겨요. 내용을 자세히 적어 주시면 더 빨리 도와드릴 수 있어요." />

      <form className={`${ms.card} ${ms.form} ${styles.formCard}`} onSubmit={onSubmit} noValidate>
        <fieldset className={ms.field}>
          <legend className={ms.label} style={{ marginBottom: 8 }}>
            문의 유형 <i className={ms.req}>필수</i>
          </legend>
          <div className={styles.types} role="radiogroup" aria-label="문의 유형">
            {INQUIRY_TYPES.map((t) => (
              <label key={t.key} className={type === t.key ? `${styles.type} ${styles.typeOn}` : styles.type}>
                <input type="radio" name="iq-type" value={t.key} checked={type === t.key} onChange={() => setType(t.key)} />
                <span className={styles.typeIcon}>
                  <Icon name={TYPE_ICON[t.key]} />
                </span>
                <span className={styles.typeText}>
                  <b>{t.label}</b>
                  <small>{t.desc}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {type === "privacy" ? <p className={ms.info}>개인정보 권리 요청은 본인 확인을 위해 추가 확인이 필요할 수 있어요.</p> : null}

        <div className={ms.field}>
          <label className={ms.label} htmlFor="iq-title">
            제목 <small>({R.titleMin}~{R.titleMax}자)</small>
          </label>
          <input
            ref={refs.title}
            id="iq-title"
            className={ms.input}
            value={title}
            maxLength={R.titleMax}
            autoComplete="off"
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "iq-title-err" : undefined}
          />
          <div className={ms.fieldFoot}>
            {err("title")}
            <span className={ms.counter}>
              {title.length} / {R.titleMax}자
            </span>
          </div>
        </div>

        <div className={ms.field}>
          <label className={ms.label} htmlFor="iq-body">
            내용 <small>({R.bodyMin}~{fmt(R.bodyMax)}자)</small>
          </label>
          <textarea
            ref={refs.body}
            id="iq-body"
            className={ms.textarea}
            rows={7}
            value={body}
            maxLength={R.bodyMax}
            onChange={(e) => setBody(e.target.value)}
            placeholder="언제, 어떤 화면에서, 어떤 일이 있었는지 적어 주세요."
            aria-invalid={!!errors.body}
            aria-describedby={errors.body ? "iq-body-err" : undefined}
          />
          <div className={ms.fieldFoot}>
            {err("body")}
            <span className={ms.counter}>
              {fmt(body.length)} / {fmt(R.bodyMax)}
            </span>
          </div>
        </div>

        <div className={ms.field}>
          <label className={ms.label} htmlFor="iq-mail">
            답변 받을 이메일
          </label>
          <input
            ref={refs.mail}
            id="iq-mail"
            className={ms.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            aria-invalid={!!errors.mail}
            aria-describedby={errors.mail ? "iq-mail-err" : undefined}
          />
          {err("mail")}
        </div>

        <div className={ms.field}>
          <label className={ms.check}>
            <input ref={refs.agree} type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-describedby={errors.agree ? "iq-agree-err" : undefined} />
            <span>
              <i className={ms.req}>[필수]</i> 문의 처리를 위한 이메일 수집·이용에 동의합니다 (처리 후 지체 없이 파기)
            </span>
          </label>
          {err("agree")}
        </div>

        <div className={ms.formActions}>
          <button type="submit" className={`${ms.btn} ${ms.btnPrimary} ${ms.btnLg}`}>
            문의 접수
          </button>
          <Link href="/support" className={`${ms.btn} ${ms.btnLg}`}>
            취소
          </Link>
        </div>
        <p className={ms.note}>화면 확인용이에요. 문의 내용은 실제로 전송되지 않아요.</p>
      </form>
    </>
  );
}
