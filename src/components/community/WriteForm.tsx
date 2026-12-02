"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "@/components/ui/AppLink";
import { EmptyState, Icon, PageHead } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import { COMMUNITY_RULES as R, HEAD_LABEL, HEADS, TOPIC_BOARDS, type PostHead, type TopicKey } from "@/data/community";
import { fmt } from "@/lib/format";
import { BoardNav } from "./parts";
import styles from "./community.module.css";

type Errors = Partial<Record<"board" | "title" | "body" | "files", string>>;

/** 글쓰기 — 게시판 · 말머리 · 제목 · 본문 · 이미지(파일 이름만, 실제 업로드 없음) · 등록(완료 안내) */
export default function WriteForm() {
  const [board, setBoard] = useState<TopicKey | "">("");
  const [head, setHead] = useState<PostHead>("free");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<{ name: string; size: number }[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // 게시판에서 글쓰기를 누르면 (?board=) 그 게시판을 미리 고른다
  useEffect(() => {
    try {
      const b = new URLSearchParams(window.location.search).get("board");
      if (b && TOPIC_BOARDS.some((x) => x.key === b)) setBoard(b as TopicKey);
    } catch {
      /* 쿼리를 읽을 수 없으면 선택 없이 시작 */
    }
  }, []);

  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    let err = "";
    const ok = picked.filter((f) => {
      if (!f.type.startsWith("image/")) {
        err = "이미지 파일만 첨부할 수 있어요";
        return false;
      }
      if (f.size > R.imgMaxMB * 1024 * 1024) {
        err = `${R.imgMaxMB}MB 이하 이미지만 첨부할 수 있어요`;
        return false;
      }
      return true;
    });
    const next = [...files, ...ok.map((f) => ({ name: f.name, size: f.size }))];
    if (next.length > R.imgMax) err = `이미지는 최대 ${R.imgMax}장까지 첨부할 수 있어요`;
    setFiles(next.slice(0, R.imgMax));
    setErrors((x) => ({ ...x, files: err || undefined }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!board) next.board = "게시판을 골라 주세요";
    if (title.trim().length < R.titleMin) next.title = `제목은 ${R.titleMin}자 이상 입력해 주세요`;
    if (body.trim().length < R.bodyMin) next.body = `본문은 ${R.bodyMin}자 이상 입력해 주세요`;
    setErrors(next);
    if (next.board) return boardRef.current?.querySelector("button")?.focus();
    if (next.title) return titleRef.current?.focus();
    if (next.body) return bodyRef.current?.focus();
    setDone(true);
    window.scrollTo({ top: 0 });
  };

  const reset = () => {
    setTitle("");
    setBody("");
    setFiles([]);
    setErrors({});
    setDone(false);
  };

  const boardInfo = TOPIC_BOARDS.find((b) => b.key === board);

  if (done && boardInfo) {
    return (
      <>
        <BoardNav current={boardInfo.key} />
        <EmptyState
          icon={<Icon name="check" />}
          title="글을 등록했어요"
          desc={`${boardInfo.title} · ${HEAD_LABEL[head]} · “${title.trim()}” — 예시 화면이라 실제로 저장되지는 않아요. 글 작성 포인트 ${R.writePoint}P (예시)`}
        >
          <Link href={`/community/${boardInfo.key}`} className={`${ms.btn} ${ms.btnPrimary}`}>
            게시판으로
          </Link>
          <button type="button" className={ms.btn} onClick={reset}>
            새 글 쓰기
          </button>
        </EmptyState>
      </>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`w-${k}-err`} className={ms.error} role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <>
      <BoardNav current={board || undefined} />
      <PageHead eyebrow="COMMUNITY" title="글쓰기" desc="게시판을 고르고 이야기를 남겨 주세요." />

      <form className={`${ms.card} ${ms.form} ${styles.writeCard}`} onSubmit={onSubmit} noValidate>
        <fieldset className={ms.field}>
          <legend className={ms.label} style={{ marginBottom: 8 }}>
            게시판 <i className={ms.req}>필수</i>
          </legend>
          <div className={styles.chipRow} ref={boardRef} role="radiogroup" aria-label="게시판" aria-describedby={errors.board ? "w-board-err" : undefined}>
            {TOPIC_BOARDS.map((b) => (
              <button
                key={b.key}
                type="button"
                role="radio"
                aria-checked={board === b.key}
                className={board === b.key ? `${ms.chip} ${ms.chipOn}` : ms.chip}
                onClick={() => {
                  setBoard(b.key);
                  setErrors((x) => ({ ...x, board: undefined }));
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
          {err("board")}
        </fieldset>

        <fieldset className={ms.field}>
          <legend className={ms.label} style={{ marginBottom: 8 }}>
            말머리
          </legend>
          <div className={styles.chipRow} role="radiogroup" aria-label="말머리">
            {HEADS.map((h) => (
              <button key={h} type="button" role="radio" aria-checked={head === h} className={head === h ? `${ms.chip} ${ms.chipOn}` : ms.chip} onClick={() => setHead(h)}>
                {HEAD_LABEL[h]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className={ms.field}>
          <label className={ms.label} htmlFor="w-title">
            제목
          </label>
          <input
            ref={titleRef}
            id="w-title"
            className={ms.input}
            value={title}
            maxLength={R.titleMax}
            placeholder="제목을 입력하세요"
            autoComplete="off"
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "w-title-err" : undefined}
          />
          <div className={ms.fieldFoot}>
            {err("title")}
            <span className={ms.counter}>
              {title.length} / {R.titleMax}
            </span>
          </div>
        </div>

        <div className={ms.field}>
          <label className={ms.label} htmlFor="w-body">
            본문
          </label>
          <textarea
            ref={bodyRef}
            id="w-body"
            className={ms.textarea}
            style={{ minHeight: 260 }}
            value={body}
            maxLength={R.bodyMax}
            placeholder={`내용을 입력하세요 (${R.bodyMin}자 이상)`}
            onChange={(e) => setBody(e.target.value)}
            aria-invalid={!!errors.body}
            aria-describedby={errors.body ? "w-body-err" : undefined}
          />
          <div className={ms.fieldFoot}>
            {err("body")}
            <span className={ms.counter}>
              {fmt(body.length)} / {fmt(R.bodyMax)}
            </span>
          </div>
        </div>

        <div className={ms.field}>
          <span className={ms.label}>
            이미지 첨부{" "}
            <small>
              최대 {R.imgMax}장, 장당 {R.imgMaxMB}MB · 예시 화면이라 실제로 올라가지 않아요
            </small>
          </span>
          <label className={`${ms.btn} ${styles.fileLabel}`}>
            <Icon name="image" />
            이미지 추가
            <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple className={styles.fileInput} onChange={onFiles} />
          </label>
          {files.length ? (
            <ul className={styles.files} aria-label="첨부한 이미지">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className={styles.file}>
                  <span>{f.name}</span>
                  <button type="button" aria-label={`${f.name} 빼기`} onClick={() => setFiles((l) => l.filter((_, j) => j !== i))}>
                    <Icon name="close" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {err("files")}
        </div>

        <p className={ms.info}>
          글 작성 시 {R.writePoint}P (하루 최대 5회). 24시간 안에 삭제하거나 운영 정책으로 삭제되면 회수돼요.
        </p>

        <div className={ms.formActions}>
          <button type="submit" className={`${ms.btn} ${ms.btnPrimary} ${ms.btnLg}`}>
            등록
          </button>
          <Link href={board ? `/community/${board}` : "/community"} className={`${ms.btn} ${ms.btnLg}`}>
            취소
          </Link>
        </div>
      </form>
    </>
  );
}
