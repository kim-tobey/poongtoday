"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "@/components/ui/AppLink";
import { Avatar, LiveBadge } from "@/components/ui";
import { DetailTabs } from "@/components/detail/parts";
import { SUGGESTED_KEYWORDS, type SearchItem, type SearchKind } from "@/data/search";
import { fmt } from "@/lib/format";
import { EmptyState, Icon, PageHead } from "./parts";
import styles from "./misc.module.css";

type Tab = "all" | SearchKind;
const PAGE = 20;

function norm(s: string) {
  return s.toLowerCase().replace(/\s+/g, "");
}

/** 이름 안의 검색어를 강조 */
function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </span>
  );
}

/**
 * 검색 — 홈 검색 폼이 /search?q= 로 보내면 그 값을 읽고, 화면 안 검색창으로도 다시 찾는다.
 * (서버가 없으므로 받은 목록 안에서 이름으로 거른다)
 */
export default function SearchView({ items }: { items: SearchItem[] }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [shown, setShown] = useState(PAGE);
  const box = useRef<HTMLInputElement>(null);

  // 주소의 ?q= 는 브라우저에서만 읽는다 (파일 빌드에서는 쿼리스트링이 없을 수도 있다)
  useEffect(() => {
    let q = "";
    try {
      q = new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
    } catch {
      q = "";
    }
    if (q) {
      setInput(q);
      setQuery(q);
    } else {
      box.current?.focus();
    }
  }, []);

  const found = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return items.filter((it) => norm(it.name).includes(q));
  }, [items, query]);

  const count = { all: found.length, streamer: found.filter((i) => i.kind === "streamer").length, donor: found.filter((i) => i.kind === "donor").length };
  const list = tab === "all" ? found : found.filter((i) => i.kind === tab);

  const run = (q: string) => {
    setInput(q);
    setQuery(q.trim());
    setTab("all");
    setShown(PAGE);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      box.current?.focus();
      return;
    }
    run(input);
  };

  const suggest = (
    <div className={styles.suggest}>
      <span className={styles.suggestLabel}>추천 검색어</span>
      {SUGGESTED_KEYWORDS.map((k) => (
        <button key={k} type="button" className={styles.chip} onClick={() => run(k)}>
          {k}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <PageHead
        eyebrow="SEARCH"
        title={query ? `“${query}” 검색 결과` : "검색"}
        desc="스트리머와 후원자를 한 번에 찾아요. 방송 중인 스트리머는 LIVE 로 표시돼요."
      />

      <form className={styles.searchForm} role="search" onSubmit={onSubmit}>
        <label className={styles.searchBox}>
          <Icon name="search" />
          <span className="sr-only">스트리머 · 후원자 검색</span>
          <input
            ref={box}
            type="search"
            value={input}
            maxLength={50}
            onChange={(e) => setInput(e.target.value)}
            placeholder="스트리머 · 후원자 이름으로 검색"
            autoComplete="off"
          />
        </label>
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary} ${styles.searchBtn}`}>
          검색
        </button>
      </form>

      {!query ? (
        <EmptyState icon={<Icon name="search" />} title="찾고 싶은 이름을 입력해 주세요" desc="스트리머 이름이나 후원자 닉네임 일부만 입력해도 찾아요.">
          {suggest}
        </EmptyState>
      ) : (
        <DetailTabs
          label="검색 결과 종류"
          tab={tab}
          onTab={(t) => {
            setTab(t);
            setShown(PAGE);
          }}
          tabs={[
            { key: "all", label: `전체 ${fmt(count.all)}` },
            { key: "streamer", label: `스트리머 ${fmt(count.streamer)}` },
            { key: "donor", label: `후원자 ${fmt(count.donor)}` },
          ]}
        >
          {list.length === 0 ? (
            <EmptyState icon={<Icon name="search" />} title={`‘${query}’에 대한 결과가 없어요`} desc="철자를 확인하거나 아래 추천 검색어로 찾아보세요.">
              {suggest}
            </EmptyState>
          ) : (
            <div>
              <p className={styles.resultBar}>
                <span className={styles.resultCount} aria-live="polite">
                  <b>{fmt(list.length)}</b>명 중 1–{Math.min(shown, list.length)}
                </span>
              </p>
              <ul className={styles.list}>
                {list.slice(0, shown).map((it) => (
                  <li key={it.key}>
                    <Link href={it.href} className={styles.resultRow}>
                      <Avatar src={it.avatar} alt="" size={40} live={it.live} />
                      <span className={styles.resultMain}>
                        <span className={styles.resultName}>
                          <Highlight text={it.name} q={query} />
                          <span className={`${styles.kindTag} ${it.kind === "donor" ? styles.kindDonor : ""}`}>{it.kind === "donor" ? "후원자" : "스트리머"}</span>
                          {it.live ? <LiveBadge size="sm" /> : null}
                        </span>
                        <span className={styles.resultSub}>
                          {it.platform} · {it.sub}
                        </span>
                      </span>
                      <Icon name="chevron" className={styles.rowArrow} />
                    </Link>
                  </li>
                ))}
              </ul>
              {list.length > shown ? (
                <button type="button" className={styles.more} onClick={() => setShown((n) => n + PAGE)}>
                  더 보기 ({fmt(list.length - shown)})
                </button>
              ) : null}
            </div>
          )}
        </DetailTabs>
      )}
    </>
  );
}
