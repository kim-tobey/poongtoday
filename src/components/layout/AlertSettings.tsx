"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { GIFT_ALERT_DEFAULT, readGiftAlert, saveGiftAlert, type GiftAlertSettings } from "@/lib/giftAlert";
import { GearIcon } from "./HeaderIcons";
import styles from "./Header.module.css";

const SEC_OPTIONS = [3, 5, 8, 12];
const MAX_OPTIONS = [1, 2, 3, 5];


/** 헤더 ⚙ — 후원 알림 설정 창 (켜기 · 최소 개수 · 표시 시간 · 한 번에 보이는 수) */
export default function AlertSettings() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<GiftAlertSettings>(GIFT_ALERT_DEFAULT);
  const [minText, setMinText] = useState(String(GIFT_ALERT_DEFAULT.min));
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const open = () => {
    const cur = readGiftAlert();
    setForm(cur);
    setMinText(String(cur.min));
    setError("");
    dialog.current?.showModal();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = minText.replace(/,/g, "").trim();
    const n = Number(v);
    if (!/^\d+$/.test(v) || n < 1) return setError("1 이상의 숫자를 입력해 주세요.");
    if (n > 10000000) return setError("10,000,000 이하로 입력해 주세요.");
    const next = { ...form, min: n };
    saveGiftAlert(next);
    dialog.current?.close();
    setToast(next.on ? `후원 알림을 저장했어요 · ${n.toLocaleString("ko-KR")}개 이상` : "후원 알림을 껐어요");
  };

  return (
    <>
      <button type="button" className={`${styles.iconButton} ${styles.iconLine}`} aria-label="후원 알림 설정" title="후원 알림 설정" onClick={open}>
        <GearIcon />
      </button>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="alert-settings-title">
        <form onSubmit={onSubmit} noValidate>
          <div className={styles.dialogHead}>
            <h2 id="alert-settings-title">후원 알림 설정</h2>
            <button type="button" className={styles.dialogClose} aria-label="닫기" onClick={() => dialog.current?.close()}>
              ✕
            </button>
          </div>

          <section className={styles.dialogBox}>
            <h3>후원 알림</h3>
            <label className={styles.check}>
              <input type="checkbox" checked={form.on} onChange={(e) => setForm({ ...form, on: e.target.checked })} />
              후원 알림 보기
            </label>
            <p className={styles.dialogNote}>홈 화면 오른쪽 아래에 실시간 후원 알림이 떠요. (예시 알림)</p>
          </section>

          <section className={styles.dialogBox}>
            <h3>최소 개수</h3>
            <label className={styles.field}>
              후원 최소 개수
              <input
                inputMode="numeric"
                autoComplete="off"
                value={minText}
                aria-invalid={error ? true : undefined}
                aria-describedby="alert-min-err"
                onChange={(e) => {
                  setMinText(e.target.value);
                  setError("");
                }}
              />
            </label>
            <p id="alert-min-err" className={styles.dialogError} role="alert">
              {error}
            </p>
            <p className={styles.dialogNote}>설정한 개수 이상의 후원만 알려 드려요.</p>
          </section>

          <section className={styles.dialogBox}>
            <h3>표시 방식</h3>
            <div className={styles.fieldRow}>
              <label className={styles.field}>
                표시 시간
                <select value={form.sec} onChange={(e) => setForm({ ...form, sec: Number(e.target.value) })}>
                  {SEC_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}초
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                한 번에 보이는 수
                <select value={form.max} onChange={(e) => setForm({ ...form, max: Number(e.target.value) })}>
                  {MAX_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}개
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <p className={styles.dialogNote}>설정은 이 브라우저에만 저장돼요.</p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.btnGhost} onClick={() => dialog.current?.close()}>
              취소
            </button>
            <button type="submit" className={styles.btnPrimary}>
              저장
            </button>
          </div>
        </form>
      </dialog>

      {toast ? (
        <div className={styles.headerToast} role="status">
          {toast}
        </div>
      ) : null}
    </>
  );
}
