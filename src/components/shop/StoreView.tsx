"use client";

import { useState } from "react";
import Link from "@/components/ui/AppLink";
import { DetailPage, Section } from "@/components/detail/parts";
import { Modal, useToast } from "@/components/member/feedback";
import f from "@/components/member/form.module.css";
import { gradeOf, type Product, type ShopData } from "@/data/shop";
import { fmt } from "@/lib/format";
import { ShopHead } from "./ShopHead";
import s from "./shop.module.css";
import { QuickViewArt } from "./QuickViewArt";

type Step = "detail" | "link" | "confirm" | "done";

/** 교환 완료 화면에 보일 예시 코드 (실제 이용권 아님) */
const DEMO_CODE = "DEMO-1130-0001";

/** /shop/store — 퀵뷰 교환 (확인 창 → 완료 안내, 화면 상태로만) */
export default function StoreView({ data }: { data: ShopData }) {
  const [held, setHeld] = useState(data.held);
  const [linked, setLinked] = useState(data.soopLinked);
  const [monthCount, setMonthCount] = useState(data.monthExchanges);
  const [modal, setModal] = useState<{ step: Step; product: Product } | null>(null);
  const [agree, setAgree] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const { toast, toastNode } = useToast();
  const g = gradeOf(data.total);
  const { rules } = data;

  const state = (p: Product) => {
    if (monthCount >= rules.monthlyLimit) return { label: "이번 달 교환 완료", go: false };
    if (held < p.price) return { label: `${fmt(p.price - held)}P 더 필요`, go: false };
    return { label: "교환하기", go: true };
  };

  const open = (p: Product) => {
    setAgree(false);
    setRevealed(false);
    setModal({ step: "detail", product: p });
  };
  const close = () => setModal(null);
  const goConfirm = () => {
    if (!modal) return;
    setAgree(false);
    setModal({ step: linked ? "confirm" : "link", product: modal.product });
  };
  const exchange = () => {
    if (!modal || !agree) return;
    setHeld((h) => h - modal.product.price);
    setMonthCount((n) => n + 1);
    setModal({ step: "done", product: modal.product });
    toast(`${modal.product.short} 교환을 신청했어요 · -${fmt(modal.product.price)}P`);
  };

  const p = modal?.product;

  return (
    <DetailPage>
      <ShopHead current="/shop/store" held={held} />

      <div className={s.stack}>
        <section className={`${f.card} ${s.hero}`} aria-labelledby="store-hero">
          <div className={s.heroText}>
            <p className={s.eyebrow}>POINT BENEFIT</p>
            <h2 id="store-hero" className={`ds-h6 ${s.heroTitle}`}>
              모은 포인트로, 라이브를 더 즐겁게.
            </h2>
            <p className={s.heroDesc}>SOOP 퀵뷰와 퀵뷰 플러스를 포인트로 만나보세요.</p>
            <Link href="/shop" className={s.heroLink}>
              포인트 모으러 가기 →
            </Link>
          </div>
          <dl className={s.walletList}>
            <div>
              <dt>이번 달 교환</dt>
              <dd>
                {monthCount}/{rules.monthlyLimit}
              </dd>
            </div>
            <div>
              <dt>활동 등급</dt>
              <dd>
                {g.cur.name}
                {g.next ? ` · ${g.next.name}까지 ${fmt(g.toNext)}P` : " · 최고"}
              </dd>
            </div>
            <div>
              <dt>SOOP 연동</dt>
              <dd className={linked ? s.ok : s.warn}>{linked ? "연동됨 · soo*****" : "미연동"}</dd>
            </div>
            <div>
              <dt>30일 내 소멸 예정</dt>
              <dd>{fmt(Math.min(data.expiring, held))}P</dd>
            </div>
            <div>
              <dt className="sr-only">포인트 내역</dt>
              <dd>
                <Link href="/me/points" className={s.more}>
                  포인트 내역 ›
                </Link>
              </dd>
            </div>
          </dl>
        </section>

        <Section title="퀵뷰 교환 상품" right={<span className={s.count}>총 {data.products.length}개 상품</span>} note="나에게 맞는 이용권을 선택하세요">
          <ul className={s.products}>
            {data.products.map((pr) => {
              const st = state(pr);
              return (
                <li key={pr.id} className={pr.plus ? `${s.product} ${s.productPlus}` : s.product}>
                  <QuickViewArt plus={pr.plus} days={pr.days} />
                  <span className={s.productLabel}>{pr.label}</span>
                  <span className={s.productSub}>SOOP · {pr.days}일 이용권</span>
                  <p className={s.productName}>{pr.short}</p>
                  <p className={s.productPrice}>
                    {fmt(pr.price)}
                    <small>P</small>
                  </p>
                  <button
                    type="button"
                    className={`${f.btn} ${f.btnBlock} ${st.go ? f.btnPrimary : ""}`}
                    onClick={() => open(pr)}
                    aria-label={`${pr.name} ${st.label}`}
                  >
                    {st.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title="이용 안내">
          <ul className={s.guide}>
            <li>
              퀵뷰 상품은 <b>SOOP 계정을 연동한 회원</b>만, <b>한 달에 {rules.monthlyLimit}번</b> 교환할 수 있어요.
            </li>
            <li>
              가입 {rules.minJoinDays}일 이후, 연동 {rules.linkWaitHours}시간 이후부터 교환할 수 있어요.
            </li>
            <li>신청 후 {rules.cancelDays}일 안에, 코드를 확인하기 전까지 취소할 수 있어요.</li>
            <li>SOOP 계정 연동은 내 정보에서 할 수 있어요.</li>
            <li className={s.guideNote}>이 화면은 시연용으로 실제 이용권은 발급되지 않아요.</li>
          </ul>
        </Section>
      </div>

      {/* 1) 상품 정보 */}
      <Modal
        open={modal?.step === "detail"}
        title={p?.name ?? ""}
        onClose={close}
        actions={
          p ? (
            <>
              <button type="button" className={f.btn} onClick={close}>
                닫기
              </button>
              {state(p).go ? (
                <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={goConfirm}>
                  교환하기
                </button>
              ) : (
                <button type="button" className={f.btn} disabled>
                  {state(p).label}
                </button>
              )}
            </>
          ) : null
        }
      >
        {p ? (
          <>
            <QuickViewArt plus={p.plus} days={p.days} size="modal" />
            <dl className={f.kv}>
              <div>
                <dt>가격</dt>
                <dd>{fmt(p.price)}P</dd>
              </div>
              <div>
                <dt>이용 기간</dt>
                <dd>{p.days}일</dd>
              </div>
              <div>
                <dt>상품 종류</dt>
                <dd>{p.plus ? "퀵뷰 플러스" : "퀵뷰"}</dd>
              </div>
              <div>
                <dt>내 보유 포인트</dt>
                <dd>
                  {fmt(held)}P{held >= p.price ? ` → 교환 후 ${fmt(held - p.price)}P` : ""}
                </dd>
              </div>
            </dl>
            {!state(p).go ? (
              <p className={s.reason}>
                {monthCount >= rules.monthlyLimit
                  ? "이번 달 교환을 이미 했어요 (12.01 다시 가능)"
                  : "포인트가 부족해요. 출석 · 활동으로 더 모아보세요."}
              </p>
            ) : null}
            <p className={f.fine}>
              코드를 확인한 뒤에는 취소할 수 없어요. 신청 후 {rules.cancelDays}일 안, 코드 확인 전까지 취소할 수 있어요.
            </p>
          </>
        ) : null}
      </Modal>

      {/* 2) SOOP 연동 필요 */}
      <Modal
        open={modal?.step === "link"}
        title="SOOP 계정 연동이 필요해요"
        onClose={close}
        actions={
          <>
            <Link href="/me/summary" className={f.btn}>
              내 정보에서 연동
            </Link>
            <button
              type="button"
              className={`${f.btn} ${f.btnPrimary}`}
              onClick={() => {
                setLinked(true);
                toast("SOOP 계정을 연동했어요 (화면 시연)");
                if (modal) setModal({ step: "confirm", product: modal.product });
              }}
            >
              연동하고 계속하기
            </button>
          </>
        }
      >
        <p>퀵뷰는 SOOP 계정을 연동한 회원만 교환할 수 있어요.</p>
        <p className={f.fine}>
          실제 서비스에서는 연동 후 {rules.linkWaitHours}시간이 지나야 교환할 수 있어요. 이 화면에서는 바로 이어서 진행해요.
        </p>
      </Modal>

      {/* 3) 교환 확인 */}
      <Modal
        open={modal?.step === "confirm"}
        title="교환하시겠어요?"
        onClose={close}
        actions={
          <>
            <button type="button" className={f.btn} onClick={close}>
              취소
            </button>
            <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={exchange} disabled={!agree}>
              교환 확정
            </button>
          </>
        }
      >
        {p ? (
          <>
            <dl className={f.kv}>
              <div>
                <dt>상품</dt>
                <dd>{p.name}</dd>
              </div>
              <div>
                <dt>차감 포인트</dt>
                <dd className={s.minus}>-{fmt(p.price)}P</dd>
              </div>
              <div>
                <dt>교환 후 잔액</dt>
                <dd>{fmt(held - p.price)}P</dd>
              </div>
              <div>
                <dt>지급 계정</dt>
                <dd>SOOP soo*****</dd>
              </div>
            </dl>
            <label className={f.check}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              코드를 확인한 뒤에는 취소할 수 없다는 점을 확인했어요
            </label>
          </>
        ) : null}
      </Modal>

      {/* 4) 완료 안내 */}
      <Modal
        open={modal?.step === "done"}
        title="교환이 완료됐어요"
        onClose={close}
        actions={
          <>
            <Link href="/me/exchanges" className={f.btn}>
              교환 내역 보기
            </Link>
            {revealed ? (
              <button
                type="button"
                className={`${f.btn} ${f.btnPrimary}`}
                onClick={() => {
                  try {
                    void navigator.clipboard?.writeText(DEMO_CODE);
                  } catch {
                    /* 복사를 못 해도 안내만 */
                  }
                  toast("복사했어요");
                }}
              >
                복사
              </button>
            ) : (
              <button type="button" className={`${f.btn} ${f.btnPrimary}`} onClick={() => setRevealed(true)}>
                코드 보기
              </button>
            )}
          </>
        }
      >
        {p ? (
          <>
            <p>
              {p.name} · -{fmt(p.price)}P · 잔액 {fmt(held)}P
            </p>
            <code className={f.code}>{revealed ? DEMO_CODE : "●●●●-●●●●-●●●●"}</code>
            <p className={f.fine}>ⓘ 코드를 보면 교환을 취소할 수 없어요 · 등록: SOOP 로그인 → 이용권 등록 → 코드 입력</p>
            <p className={f.fine}>시연용 예시 코드예요. 실제 이용권은 발급되지 않아요.</p>
          </>
        ) : null}
      </Modal>
      {toastNode}
    </DetailPage>
  );
}
