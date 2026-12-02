"use client";

/**
 * 에디터 모드 — Shift 를 빠르게 두 번 누르거나, 화면 왼쪽 아래 [에디터] 버튼을 누르면 켜지고 꺼진다.
 *
 * 켜진 동안 화면의 요소에 마우스를 올리면 테두리로 표시되고, 누르면 그 자리에 "수정 메모"를 남길 수 있다.
 * (링크 · 버튼은 눌러도 동작하지 않는다.) 메모는 이 브라우저(localStorage)에만 저장되고,
 * [전체 복사] 로 "어느 화면 · 어느 요소 · 무엇을 고칠지" 목록을 복사해 Claude 에게 붙여 넣으면 된다.
 * 서버가 없으므로 파일로 연 화면(index.html)에서도 똑같이 동작한다.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./EditMode.module.css";

type Note = {
  id: string;
  page: string;
  selector: string;
  /** 사람이 알아보기 쉬운 요소 설명 (섹션 제목 › 요소 글자) */
  label: string;
  /** 디자인 코드 위치 힌트 (CSS 모듈 파일 · 클래스) */
  source: string;
  memo: string;
  /** 요소를 다시 못 찾을 때 쓰는 문서 기준 위치 */
  x: number;
  y: number;
  createdAt: number;
};

type Draft = { el: Element; selector: string; label: string; source: string; x: number; y: number; memo: string; editId?: string };

const STORE_KEY = "ptd-edit-notes";
const DOUBLE_MS = 400;
const UI_ATTR = "data-edit-mode-ui";

/* ── 저장 ─────────────────────────── */

function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const list = raw ? (JSON.parse(raw) as Note[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveNotes(list: Note[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch {
    /* 저장이 막힌 브라우저 — 이번 화면에서만 유지 */
  }
}

/* ── 화면 · 요소 설명 ───────────────── */

/** 지금 화면 이름 — 개발 서버는 주소, 파일로 연 화면은 파일 이름을 주소로 되돌린다 */
function currentPage() {
  const { protocol, pathname } = window.location;
  if (protocol !== "file:") return pathname.replace(/\/$/, "") || "/";
  const file = decodeURIComponent(pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
  return file === "index" ? "/" : `/${file.replace(/-/g, "/")}`;
}

function isUi(el: Element | null) {
  return !!el?.closest(`[${UI_ATTR}]`);
}

function cssPath(el: Element): string {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && parts.length < 8) {
    if (node.id) {
      parts.unshift(`#${CSS.escape(node.id)}`);
      break;
    }
    const tag = node.tagName.toLowerCase();
    const parent: Element | null = node.parentElement;
    if (!parent) break;
    const same = Array.from(parent.children).filter((c) => c.tagName === node!.tagName);
    parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(node) + 1})` : tag);
    node = parent;
  }
  return parts.join(" > ");
}

/** CSS 모듈 클래스 "home-module__06co2W__windRow" → "home.module.css · .windRow" */
function sourceHint(el: Element): string {
  let node: Element | null = el;
  for (let i = 0; node && i < 6; i++, node = node.parentElement) {
    const cls = Array.from(node.classList).find((c) => /-module__/.test(c));
    if (cls) {
      const m = cls.match(/^(.+?)-module__[^_]+__(.+)$/);
      if (m) return `${m[1]}.module.css · .${m[2]}`;
    }
  }
  return el.tagName.toLowerCase();
}

function clip(text: string, n: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

function describe(el: Element): string {
  const own = clip(el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.getAttribute("alt") || "", 40);
  const section = el.closest("section, article, header, footer, nav, aside, main");
  const heading = section?.querySelector("h1, h2, h3");
  const where = heading && !heading.contains(el) ? clip(heading.textContent || "", 24) : "";
  const tag = el.tagName.toLowerCase();
  return [where, own ? `${tag} "${own}"` : tag].filter(Boolean).join(" › ");
}

function docRect(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

function toMarkdown(notes: Note[]) {
  const pages = Array.from(new Set(notes.map((n) => n.page)));
  const lines = ["# 풍투데이 수정 요청", ""];
  let i = 0;
  for (const page of pages) {
    lines.push(`## 화면 ${page}`);
    for (const n of notes.filter((x) => x.page === page)) {
      i += 1;
      lines.push(`${i}. ${n.memo || "(메모 없음)"}`);
      lines.push(`   - 요소: ${n.label}`);
      lines.push(`   - 코드 힌트: ${n.source} · \`${n.selector}\``);
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute(UI_ATTR, "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

/* ── 컴포넌트 ─────────────────────── */

export default function EditMode() {
  const [on, setOn] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [hover, setHover] = useState<{ x: number; y: number; w: number; h: number; label: string } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [page, setPage] = useState("/");
  const [panelOpen, setPanelOpen] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [toast, setToast] = useState("");
  const [, setTick] = useState(0); // 스크롤 · 크기 변경 때 핀 위치 다시 계산
  const lastShift = useRef(0);
  const shiftClean = useRef(false);
  const memoRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setNotes(loadNotes());
    setPage(currentPage());
  }, []);

  const update = useCallback((fn: (list: Note[]) => Note[]) => {
    setNotes((prev) => {
      const next = fn(prev);
      saveNotes(next);
      return next;
    });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 1800);
  };

  /* Shift 두 번 → 켜기 / 끄기 (입력 칸에서는 무시 — 한글 쌍자음도 Shift 를 쓰므로) */
  useEffect(() => {
    const typing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    };
    const down = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        shiftClean.current = !e.repeat;
        return;
      }
      shiftClean.current = false;
      lastShift.current = 0;
      if (e.key === "Escape" && on) {
        if (draft) setDraft(null);
        else setOn(false);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key !== "Shift" || !shiftClean.current || typing(e.target)) return;
      shiftClean.current = false;
      const now = performance.now();
      if (now - lastShift.current < DOUBLE_MS) {
        lastShift.current = 0;
        setOn((v) => !v);
        setDraft(null);
        setHover(null);
      } else {
        lastShift.current = now;
      }
    };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
    };
  }, [on, draft]);

  /* 켜진 동안: 마우스 올린 요소 표시, 누르면 메모 창 (페이지의 원래 클릭 동작은 막는다) */
  useEffect(() => {
    if (!on) return;
    const move = (e: MouseEvent) => {
      if (draft) return;
      const el = e.target as Element | null;
      if (!el || isUi(el) || el === document.documentElement || el === document.body) {
        setHover(null);
        return;
      }
      setHover({ ...docRect(el), label: describe(el) });
    };
    const block = (e: Event) => {
      const el = e.target as Element | null;
      if (!el || isUi(el)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      const el = e.target as Element | null;
      if (!el || isUi(el)) return;
      e.preventDefault();
      e.stopPropagation();
      if (el === document.documentElement || el === document.body) return;
      const r = docRect(el);
      setHover(null);
      setDraft({ el, selector: cssPath(el), label: describe(el), source: sourceHint(el), x: r.x, y: r.y, memo: "" });
    };
    const leave = () => setHover(null);
    document.addEventListener("mousemove", move, true);
    document.addEventListener("click", click, true);
    document.addEventListener("mousedown", block, true);
    document.addEventListener("pointerdown", block, true);
    document.addEventListener("submit", block, true);
    document.documentElement.addEventListener("mouseleave", leave);
    document.documentElement.classList.add(styles.editing);
    return () => {
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("mousedown", block, true);
      document.removeEventListener("pointerdown", block, true);
      document.removeEventListener("submit", block, true);
      document.documentElement.removeEventListener("mouseleave", leave);
      document.documentElement.classList.remove(styles.editing);
    };
  }, [on, draft]);

  /* 핀 위치 따라가기 */
  useEffect(() => {
    if (!on) return;
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("scroll", bump, { passive: true });
    window.addEventListener("resize", bump);
    const id = window.setInterval(bump, 1000); // 탭 전환 등으로 화면이 바뀌어도 따라가게
    return () => {
      window.removeEventListener("scroll", bump);
      window.removeEventListener("resize", bump);
      window.clearInterval(id);
    };
  }, [on]);

  useEffect(() => {
    if (draft) memoRef.current?.focus();
  }, [draft]);

  const saveDraft = () => {
    if (!draft) return;
    const memo = draft.memo.trim();
    if (draft.editId) {
      update((list) => list.map((n) => (n.id === draft.editId ? { ...n, memo } : n)));
    } else {
      const note: Note = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        page,
        selector: draft.selector,
        label: draft.label,
        source: draft.source,
        memo,
        x: draft.x,
        y: draft.y,
        createdAt: Date.now(),
      };
      update((list) => [...list, note]);
    }
    setDraft(null);
    setPanelOpen(true);
  };

  const pinPos = (n: Note) => {
    try {
      const el = document.querySelector(n.selector);
      if (el) {
        const r = docRect(el);
        if (r.w || r.h) return { x: r.x, y: r.y };
      }
    } catch {
      /* 선택자가 깨졌으면 저장해 둔 위치 */
    }
    return { x: n.x, y: n.y };
  };

  const copyAll = async () => {
    if (!notes.length) return;
    const ok = await copyText(toMarkdown(notes));
    showToast(ok ? "수정 목록을 복사했어요. Claude 에게 붙여 넣으세요." : "복사하지 못했어요. 목록을 직접 선택해 복사해 주세요.");
  };

  /* 화면 왼쪽 아래 켜기 / 끄기 버튼 — 늘 보인다 (개발 서버에서는 Next.js 표시 버튼 위로 비켜 선다) */
  const toggle = (
    <button
      {...{ [UI_ATTR]: "" }}
      type="button"
      className={`${styles.toggle} ${on ? styles.toggleOn : ""} ${process.env.NODE_ENV === "development" ? styles.toggleDev : ""}`}
      aria-pressed={on}
      title="에디터 모드 켜기 / 끄기 (Shift 두 번)"
      onClick={() => {
        setOn((v) => !v);
        setDraft(null);
        setHover(null);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
      </svg>
      {on ? "에디터 끄기" : "에디터"}
    </button>
  );

  if (!on) return toggle;

  const pageNotes = notes.filter((n) => n.page === page);
  const numberOf = (n: Note) => notes.indexOf(n) + 1;
  const popX = draft ? Math.min(Math.max(8, draft.x - window.scrollX), window.innerWidth - 336) : 0;
  const popYRaw = draft ? draft.y - window.scrollY + 8 : 0;
  const popY = draft ? Math.min(Math.max(56, popYRaw), window.innerHeight - 220) : 0;

  return (
    <div {...{ [UI_ATTR]: "" }} className={styles.root}>
      <div className={styles.bar} role="status">
        <strong>에디터 모드</strong>
        <span>고칠 곳을 눌러 메모를 남기세요 · 끄기: 왼쪽 아래 버튼 · Shift 두 번 · Esc</span>
      </div>
      {toggle}

      {hover ? (
        <div
          className={styles.hover}
          style={{ left: hover.x - window.scrollX, top: hover.y - window.scrollY, width: hover.w, height: hover.h }}
          aria-hidden="true"
        >
          <span className={styles.hoverLabel}>{hover.label}</span>
        </div>
      ) : null}

      {pageNotes.map((n) => {
        const p = pinPos(n);
        return (
          <button
            key={n.id}
            type="button"
            className={styles.pin}
            style={{ left: p.x - window.scrollX - 10, top: p.y - window.scrollY - 10 }}
            title={n.memo || "(메모 없음)"}
            aria-label={`${numberOf(n)}번 메모 고치기`}
            onClick={() => setDraft({ el: document.body, selector: n.selector, label: n.label, source: n.source, x: n.x, y: n.y, memo: n.memo, editId: n.id })}
          >
            {numberOf(n)}
          </button>
        );
      })}

      {draft ? (
        <div className={styles.pop} style={{ left: popX, top: popY }} role="dialog" aria-label="수정 메모">
          <div className={styles.popHead}>
            <strong>{draft.editId ? "메모 고치기" : "수정 메모"}</strong>
            <span className={styles.popTarget}>{draft.label}</span>
          </div>
          <textarea
            ref={memoRef}
            className={styles.memo}
            rows={3}
            placeholder="무엇을 어떻게 고칠지 적어 주세요 (예: 글자를 더 크게, 순서를 바꿔 줘)"
            value={draft.memo}
            onChange={(e) => setDraft({ ...draft, memo: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) saveDraft();
            }}
          />
          <div className={styles.popActions}>
            <span className={styles.popHint}>⌘/Ctrl + Enter 로 저장</span>
            <button type="button" className={styles.btnGhost} onClick={() => setDraft(null)}>
              취소
            </button>
            <button type="button" className={styles.btnPrimary} onClick={saveDraft}>
              저장
            </button>
          </div>
        </div>
      ) : null}

      <aside className={`${styles.panel} ${panelOpen ? "" : styles.panelClosed}`} aria-label="수정 메모 목록">
        <div className={styles.panelHead}>
          <button type="button" className={styles.panelToggle} onClick={() => setPanelOpen((v) => !v)} aria-expanded={panelOpen}>
            수정 메모 <b>{notes.length}</b>
            <span aria-hidden="true">{panelOpen ? "▾" : "▴"}</span>
          </button>
          <button type="button" className={styles.btnPrimary} onClick={copyAll} disabled={!notes.length}>
            전체 복사
          </button>
        </div>
        {panelOpen ? (
          <>
            {notes.length ? (
              <ol className={styles.list}>
                {notes.map((n) => (
                  <li key={n.id} className={n.page === page ? styles.itemHere : styles.item}>
                    <span className={styles.num}>{numberOf(n)}</span>
                    <div className={styles.itemBody}>
                      <span className={styles.itemPage}>{n.page}</span>
                      <span className={styles.itemMemo}>{n.memo || "(메모 없음)"}</span>
                      <span className={styles.itemLabel}>{n.label}</span>
                    </div>
                    <button type="button" className={styles.del} aria-label={`${numberOf(n)}번 메모 지우기`} onClick={() => update((list) => list.filter((x) => x.id !== n.id))}>
                      ×
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={styles.empty}>아직 메모가 없어요. 화면에서 고칠 곳을 눌러 보세요.</p>
            )}
            {notes.length ? (
              <div className={styles.panelFoot}>
                {confirmClear ? (
                  <>
                    <span>메모 {notes.length}개를 모두 지울까요?</span>
                    <button type="button" className={styles.btnGhost} onClick={() => setConfirmClear(false)}>
                      아니요
                    </button>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      onClick={() => {
                        update(() => []);
                        setConfirmClear(false);
                      }}
                    >
                      모두 지우기
                    </button>
                  </>
                ) : (
                  <button type="button" className={styles.btnGhost} onClick={() => setConfirmClear(true)}>
                    모두 지우기
                  </button>
                )}
              </div>
            ) : null}
          </>
        ) : null}
      </aside>

      {toast ? (
        <div className={styles.toast} role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
