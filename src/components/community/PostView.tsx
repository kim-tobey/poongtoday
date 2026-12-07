"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "@/components/ui/AppLink";
import { Icon, useToast } from "@/components/misc/parts";
import ms from "@/components/misc/misc.module.css";
import { COMMUNITY_RULES, relTime, type PostComment, type PostData } from "@/data/community";
import { fmt } from "@/lib/format";
import { CountBadge, TopicLabel } from "@/components/ui";
import { ChatIcon, ClockIcon, FlagIcon, ShareIcon, ThumbDownIcon, ThumbUpIcon } from "@/components/ui/StatIcons";
import { DUMMY_USER } from "@/lib/sitemap";
import { Author, BoardNav, HotTag, postHref } from "./parts";
import styles from "./community.module.css";

const REPORT_REASONS = ["욕설·비하", "스팸·광고", "음란·불법 정보", "개인정보 노출", "도배", "기타"];

interface LocalComment extends PostComment {
  mine?: boolean;
}

/** 게시글 — 본문 · 추천 · 비추천 · 공유 · 신고, 댓글(화면 안에서만 추가), 이전 · 다음 글 */
export default function PostView({ data }: { data: PostData }) {
  const { post, newer, older } = data;
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reported, setReported] = useState(false);
  const [comments, setComments] = useState<LocalComment[]>(() => [...data.comments].sort((a, b) => a.minutes - b.minutes));
  const [draft, setDraft] = useState("");
  const [cmtErr, setCmtErr] = useState("");
  const { toast, show } = useToast();

  const up = post.up + (vote === "up" ? 1 : 0);
  const down = post.down + (vote === "down" ? 1 : 0);

  const onVote = (v: "up" | "down") => {
    const next = vote === v ? null : v;
    setVote(next);
    show(next === "up" ? "추천했어요" : next === "down" ? "비추천했어요" : "취소했어요");
  };

  const onShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      show("글 주소를 복사했어요");
    } catch {
      show("주소를 복사하지 못했어요. 주소창의 주소를 복사해 주세요");
    }
  };

  const onReport = (e: FormEvent) => {
    e.preventDefault();
    if (!reason) {
      show("신고 사유를 골라 주세요");
      return;
    }
    setReported(true);
    setReportOpen(false);
    show("신고를 접수했어요. 운영 정책에 따라 확인할게요");
  };

  const onComment = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) {
      setCmtErr("댓글을 입력해 주세요");
      return;
    }
    setComments((l) => [{ id: `mine-${l.length + 1}`, author: DUMMY_USER.nickname, level: DUMMY_USER.level, text: t, minutes: 0, reply: false, mine: true }, ...l]);
    setDraft("");
    setCmtErr("");
    show(t.length >= 5 ? `댓글을 등록했어요 · ${COMMUNITY_RULES.commentPoint}P 적립 (예시)` : "댓글을 등록했어요 · 5자 이상부터 포인트가 적립돼요");
  };

  const near = [
    { label: "이전 글", p: newer },
    { label: "다음 글", p: older },
  ];

  return (
    <>
      <BoardNav current={post.topic} />

      <article className={styles.post} aria-labelledby="post-title">
        <div className={styles.postTags}>
          <TopicLabel label={post.topicLabel} href={`/community/${post.topic}`} />
          {post.hot ? <HotTag /> : null}
        </div>
        <h1 id="post-title" className={styles.postH1}>
          {post.title}
        </h1>
        <div className={styles.postInfo}>
          <Author name={post.author} level={post.level} />
          <span className={styles.metaIcon}>
            <ClockIcon />
            {relTime(post.minutes)}
          </span>
          <span>조회 {fmt(post.views)}</span>
          <span className={styles.metaIcon}>
            <ChatIcon />
            <span className="sr-only">댓글</span>
            {comments.length}
          </span>
        </div>

        <div className={styles.postBody}>
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {post.images.length ? (
            <div className={styles.postImages}>
              {post.images.map((src) => (
                <Image key={src} src={src} alt={`${post.title} 첨부 이미지`} width={480} height={270} sizes="(max-width: 767px) 100vw, 480px" className={styles.postImage} />
              ))}
            </div>
          ) : post.media ? (
            <div className={styles.attach}>
              <Icon name="image" />
              {post.media === "video" ? "영상 첨부" : "이미지 첨부"} (예시 화면에서는 표시를 생략해요)
            </div>
          ) : null}
        </div>

        <div className={styles.actions}>
          <button type="button" className={`${ms.btn} ${vote === "up" ? ms.btnOn : ""}`} aria-pressed={vote === "up"} onClick={() => onVote("up")}>
            <ThumbUpIcon />
            추천 {up}
          </button>
          <button type="button" className={`${ms.btn} ${vote === "down" ? ms.btnOn : ""}`} aria-pressed={vote === "down"} onClick={() => onVote("down")}>
            <ThumbDownIcon />
            비추천 {down}
          </button>
          {/* 공유 · 신고: 모바일에서는 글자를 숨긴 36 × 36 아이콘 버튼으로 오른쪽 끝에 (한 줄 유지) */}
          <button type="button" className={`${ms.btn} ${styles.actIcon} ${styles.actPush}`} onClick={onShare}>
            <ShareIcon />
            <span className={styles.actText}>공유</span>
          </button>
          <button type="button" className={`${ms.btn} ${styles.actIcon}`} aria-expanded={reportOpen} onClick={() => setReportOpen((o) => !o)} disabled={reported}>
            <FlagIcon />
            <span className={styles.actText}>{reported ? "신고함" : "신고"}</span>
          </button>
        </div>

        {reportOpen ? (
          <form className={styles.report} onSubmit={onReport}>
            <fieldset className={ms.field}>
              <legend>신고 사유</legend>
              <div className={styles.reportOpts}>
                {REPORT_REASONS.map((r) => (
                  <label key={r} className={ms.check}>
                    <input type="radio" name="report" value={r} checked={reason === r} onChange={() => setReason(r)} />
                    <span>{r}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className={ms.note} style={{ marginBottom: 12 }}>
              신고가 쌓이면 운영 정책에 따라 블라인드될 수 있어요. 허위 신고는 제재 대상이에요.
            </p>
            <div className={ms.formActions}>
              <button type="submit" className={`${ms.btn} ${ms.btnPrimary}`}>
                신고하기
              </button>
              <button type="button" className={ms.btn} onClick={() => setReportOpen(false)}>
                취소
              </button>
            </div>
          </form>
        ) : null}
      </article>

      <section className={styles.comments} aria-labelledby="cmt-title">
        <div className={styles.cmtTitleRow}>
          <h2 id="cmt-title" className="ds-h6">
            댓글
          </h2>
          <CountBadge value={comments.length} label="댓글" />
        </div>
        <form className={styles.commentForm} onSubmit={onComment}>
          <label htmlFor="cmt-input" className="sr-only">
            댓글
          </label>
          <textarea
            id="cmt-input"
            className={ms.textarea}
            value={draft}
            maxLength={COMMUNITY_RULES.commentMax}
            onChange={(e) => {
              setDraft(e.target.value);
              if (cmtErr) setCmtErr("");
            }}
            placeholder="댓글을 입력하세요 (5자 이상 포인트 적립)"
            aria-invalid={!!cmtErr}
            aria-describedby={cmtErr ? "cmt-err" : undefined}
          />
          {/* 네이버 카페 · 유튜브 댓글처럼 입력창 아래 줄: 왼쪽 글자 수 · 오른쪽 등록 (카드 안 버튼 높이 36) */}
          <div className={styles.commentBar}>
            <span className={styles.commentCount} aria-live="polite">
              {draft.length} / {COMMUNITY_RULES.commentMax}자
            </span>
            <button type="submit" className={`${ms.btn} ${ms.btnPrimary} ${styles.commentSubmit}`}>
              등록
            </button>
          </div>
        </form>
        <div className={ms.fieldFoot}>
          {cmtErr ? (
            <p id="cmt-err" className={ms.error} role="alert">
              {cmtErr}
            </p>
          ) : null}
        </div>

        {comments.length ? (
          <ul className={styles.cmtList}>
            {comments.map((c) => (
              <li key={c.id} className={`${styles.cmt} ${c.reply ? styles.cmtReply : ""} ${c.mine ? styles.cmtMine : ""}`}>
                <div className={styles.cmtHead}>
                  <Author name={c.author} level={c.level} />
                  {c.mine ? <span className={styles.mineTag}>내 댓글</span> : null}
                  <time>{c.minutes === 0 ? "방금 전" : relTime(c.minutes)}</time>
                </div>
                <p className={styles.cmtText}>{c.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={ms.note} style={{ marginTop: 12 }}>
            첫 댓글을 남겨 보세요.
          </p>
        )}
      </section>

      <ul className={styles.nearby} aria-label="이전 · 다음 글">
        {near.map(({ label, p }) => (
          <li key={label}>
            {p ? (
              <Link href={postHref(p.id)} className={styles.nearRow}>
                <span>{label}</span>
                <span className={styles.postTitle}>{p.title}</span>
                <span>{relTime(p.minutes)}</span>
              </Link>
            ) : (
              <div className={styles.nearRow}>
                <span>{label}</span>
                <span>{label === "이전 글" ? "가장 최근 글이에요." : "마지막 글이에요."}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className={styles.listBtnRow}>
        <Link href={`/community/${post.topic}`} className={styles.listBtn}>
          목록으로
        </Link>
      </div>
      {toast}
    </>
  );
}
