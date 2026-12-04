"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/AppLink";
import { Avatar, LiveBadge, Segmented } from "@/components/ui";
import { DataTable, StatusTag, type DataColumn } from "@/components/detail/parts";
import { LockIcon } from "@/components/ranking/parts";
import rs from "@/components/ranking/ranking.module.css";
import {
  EXCHANGE_STATUS_LABEL,
  type ActivityRow,
  type ExchangeStatus,
  type LedgerRow,
  type LedgerType,
  type MemberData,
} from "@/data/member";
import { fmt } from "@/lib/format";
import f from "./form.module.css";
import m from "./me.module.css";

type Toast = (text: string) => void;

/** 빈 상태 */
function Empty({ icon, text, action }: { icon: string; text: string; action?: { href: string; label: string } }) {
  return (
    <div className={m.empty}>
      <span className={`emoji ${m.emptyIcon}`} aria-hidden="true">
        {icon}
      </span>
      <p>{text}</p>
      {action ? (
        <Link href={action.href} className={`${f.btn} ${f.btnSm} ${f.btnPrimary}`}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

/** 칩 묶음 (랭킹 화면 FilterChip 그대로) */
function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className={`${rs.chips} ${m.chips}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? `${rs.chip} ${rs.chipActive}` : rs.chip}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────── 즐겨찾기 ───────── */

export function FavoritesPanel({ data, toast }: { data: MemberData; toast: Toast }) {
  const [kind, setKind] = useState<"streamer" | "donor">("streamer");
  const [items, setItems] = useState(data.favorites);
  const list = items.filter((x) => x.kind === kind);

  return (
    <section className={f.card} aria-label="즐겨찾기">
      <div className={m.panelHead}>
        <Segmented
          label="즐겨찾기 종류"
          value={kind}
          onChange={setKind}
          options={[
            { value: "streamer", label: "스트리머" },
            { value: "donor", label: "후원자" },
          ]}
        />
        <span className={m.sub}>
          {items.length}/{data.favMax}
        </span>
      </div>
      {list.length ? (
        <ul className={m.list}>
          {list.map((x) => (
            <li key={x.id} className={m.favRow}>
              {x.private ? (
                <>
                  <span className={m.lockAv} aria-hidden="true">
                    <LockIcon className="" />
                  </span>
                  <div className={m.grow}>
                    <p className={m.rowLabel}>비공개 전환된 대상</p>
                    <p className={m.sub}>후원자가 비공개로 바꿔 정보를 볼 수 없어요</p>
                  </div>
                </>
              ) : (
                <>
                  <Avatar src={x.avatar} alt="" size={40} live={x.live} />
                  <div className={m.grow}>
                    <p className={m.rowLabel}>
                      <Link href={x.href} className={m.link}>
                        {x.name}
                      </Link>
                      {x.live ? <LiveBadge size="sm" /> : null}
                    </p>
                    <p className={m.sub}>{x.handle}</p>
                  </div>
                </>
              )}
              <button
                type="button"
                className={`${f.btn} ${f.btnSm} ${f.btnGhost}`}
                onClick={() => {
                  setItems((all) => all.filter((y) => y.id !== x.id));
                  toast("즐겨찾기를 해제했어요");
                }}
                aria-label={`${x.private ? "비공개 대상" : x.name} 즐겨찾기 해제`}
              >
                <span className={m.starOn} aria-hidden="true">
                  ★
                </span>
                해제
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="⭐" text="검색해서 ☆를 눌러 추가해 보세요" action={{ href: "/search", label: "검색하기" }} />
      )}
    </section>
  );
}

/* ───────── 포인트 내역 ───────── */

const LEDGER_TYPES: readonly ("전체" | LedgerType)[] = ["전체", "적립", "사용", "회수", "소멸", "환원", "보류"];

export function PointsPanel({ data }: { data: MemberData }) {
  const [type, setType] = useState<"전체" | LedgerType>("전체");
  const [per, setPer] = useState<"1" | "3">("1");
  const rows = useMemo(
    () => data.ledger.filter((x) => (type === "전체" || x.type === type) && x.daysAgo <= (per === "3" ? 90 : 30)),
    [data.ledger, type, per],
  );
  const columns: DataColumn<LedgerRow>[] = [
    { key: "at", label: "일시", width: 110, align: "left", render: (r) => r.at },
    { key: "type", label: "유형", width: 70, align: "center", render: (r) => <span className={rs.tag}>{r.type}</span> },
    { key: "text", label: "내용", width: 260, align: "left", render: (r) => <span className={m.ledgerText}>{r.text}</span> },
    {
      key: "amount",
      label: "포인트",
      width: 90,
      font: "main",
      render: (r) => (
        <span className={r.type === "보류" ? m.pending : r.amount >= 0 ? m.plus : m.minus}>
          {r.amount >= 0 ? "+" : ""}
          {fmt(r.amount)}P
        </span>
      ),
    },
    { key: "bal", label: "잔액", width: 90, render: (r) => (r.balance == null ? "-" : `${fmt(r.balance)}P`) },
  ];

  return (
    <div className={m.stack}>
      <div className={`${f.card} ${m.pointSum}`}>
        <span>
          보유 <b>{fmt(data.held)}P</b>
        </span>
        <span>
          누적 <b>{fmt(data.total)}P</b>
        </span>
        <span>
          30일 내 소멸 예정 <b>{fmt(data.expiring)}P</b>
        </span>
      </div>
      <div className={m.filters}>
        <Chips label="유형" value={type} onChange={setType} options={LEDGER_TYPES.map((t) => ({ value: t, label: t }))} />
        <Chips
          label="기간"
          value={per}
          onChange={setPer}
          options={[
            { value: "1", label: "1개월" },
            { value: "3", label: "3개월" },
          ]}
        />
      </div>
      <DataTable
        caption="포인트 내역"
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        empty={<Empty icon="🔎" text="조건에 맞는 내역이 없어요" />}
      />
      <p className={m.fine}>포인트는 적립일부터 365일이 지나면 소멸해요. 보류는 확인 중인 적립이에요.</p>
    </div>
  );
}

/* ───────── 교환 내역 ───────── */

const STATUS_TONE: Record<ExchangeStatus, "ok" | "fail" | "live" | "end"> = {
  REQUESTED: "live",
  ISSUED: "ok",
  REVEALED: "ok",
  CANCELED: "end",
  FAILED: "fail",
};

export function ExchangesPanel({ data, toast }: { data: MemberData; toast: Toast }) {
  if (!data.exchanges.length) {
    return (
      <section className={f.card}>
        <Empty icon="🎁" text="아직 교환 내역이 없어요" action={{ href: "/shop/store", label: "포인트 사용하기" }} />
      </section>
    );
  }
  return (
    <div className={m.stack}>
      <ul className={m.cards}>
        {data.exchanges.map((x) => (
          <li key={x.id} className={`${f.card} ${m.exCard}`}>
            <div className={m.exHead}>
              <div className={m.grow}>
                <p className={m.rowLabel}>{x.name}</p>
                <p className={m.sub}>
                  {x.status === "FAILED" ? `${fmt(x.price)}P 환원` : `-${fmt(x.price)}P`} · {x.at}
                </p>
              </div>
              <StatusTag status={STATUS_TONE[x.status]}>{EXCHANGE_STATUS_LABEL[x.status]}</StatusTag>
            </div>
            {x.status === "REVEALED" ? (
              <div className={m.codeRow}>
                <code className={m.code}>{x.code}</code>
                <button
                  type="button"
                  className={`${f.btn} ${f.btnSm}`}
                  onClick={() => {
                    try {
                      void navigator.clipboard?.writeText(x.code);
                    } catch {
                      /* 안내만 */
                    }
                    toast("복사했어요");
                  }}
                >
                  복사
                </button>
              </div>
            ) : null}
            <div className={m.exFoot}>
              <span className={m.fine}>
                {x.status === "REVEALED"
                  ? "코드 확인 후에는 취소할 수 없어요"
                  : x.status === "FAILED"
                    ? "지급에 실패해 포인트를 돌려 드렸어요"
                    : ""}
              </span>
              <Link href="/support/inquiry" className={m.more}>
                문의하기 ›
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <p className={m.fine}>퀵뷰는 한 달에 1번 교환할 수 있어요. 신청 후 7일 안, 코드 확인 전까지 취소할 수 있어요.</p>
      <Link href="/shop/store" className={`${f.btn} ${f.btnPrimary} ${m.selfStart}`}>
        포인트 사용하기
      </Link>
    </div>
  );
}

/* ───────── 내 활동 ───────── */

export function ActivityPanel({ data }: { data: MemberData }) {
  const [t, setT] = useState<"posts" | "comments" | "likes">("posts");
  const list: ActivityRow[] = data.activity[t];
  return (
    <section className={f.card} aria-label="내 활동">
      <div className={m.panelHead}>
        <Segmented
          label="활동 종류"
          value={t}
          onChange={setT}
          options={[
            { value: "posts", label: `내 글 ${data.activity.posts.length}` },
            { value: "comments", label: `내 댓글 ${data.activity.comments.length}` },
            { value: "likes", label: `추천한 글 ${data.activity.likes.length}` },
          ]}
        />
      </div>
      {list.length ? (
        <ul className={m.list}>
          {list.map((a) => (
            <li key={a.id} className={m.actRow}>
              <span className={rs.tag}>{a.board}</span>
              <div className={m.grow}>
                <Link href={a.href} className={`${m.rowLabel} ${m.link}`}>
                  {a.title}
                </Link>
                {a.quote ? <p className={m.quote}>“{a.quote}”</p> : null}
              </div>
              <span className={m.time}>{a.at}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="✏️" text="아직 내역이 없어요" action={{ href: "/community/write", label: "글쓰기" }} />
      )}
    </section>
  );
}
