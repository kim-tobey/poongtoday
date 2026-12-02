import type { Metadata } from "next";
import Link from "@/components/ui/AppLink";
import { Container } from "@/components/ui";
import { findPage } from "@/lib/sitemap";
import styles from "./PlannedPage.module.css";

/** 동적 주소 값을 사람이 읽는 이름으로 (내 정보 탭 · 게시판) */
const PARAM_LABEL: Record<string, string> = {
  summary: "내 정보",
  favorites: "즐겨찾기",
  points: "포인트 내역",
  exchanges: "교환 내역",
  activity: "내 활동",
  account: "회원정보 수정",
  withdraw: "회원 탈퇴",
  live: "실시간 인기글",
  soop: "SOOP",
  youtube: "유튜브",
  chzzk: "치지직",
  funnation: "펀네이션",
  excel: "엑셀",
  star: "스타",
  lol: "LOL",
  fconline: "FC온",
  game: "게임",
  humor: "유머",
  sports: "스포츠",
};

export function plannedMetadata(path: string): Metadata {
  return { title: findPage(path)?.title ?? "준비 중" };
}

/**
 * 아직 만들지 않은 화면의 빈 틀.
 * 개편 기획서에 적힌 이 화면의 내용과, 몇 단계에서 만드는지를 보여 준다.
 */
export default function PlannedPage({ path, param }: { path: string; param?: string }) {
  const page = findPage(path);
  if (!page) return null;
  const sub = param ? (PARAM_LABEL[param] ?? param) : null;

  return (
    <Container>
      {page.group ? <p className={styles.crumb}>{page.group}</p> : null}
      <h1 className={`${styles.title} ds-h5`}>
        {page.title}
        {sub && sub !== page.title ? <span className={styles.sub}> · {sub}</span> : null}
      </h1>
      <p className={styles.desc}>{page.desc}</p>

      <section className={styles.card} aria-labelledby="planned-title">
        <div className={styles.cardHead}>
          <h2 id="planned-title" className={styles.cardTitle}>
            준비 중인 화면이에요
          </h2>
          {page.phase ? <span className={styles.phase}>{page.phase}단계에서 만들어요</span> : null}
        </div>
        {page.sections?.length ? (
          <>
            <p className={styles.lead}>개편 기획서 기준으로 이런 내용이 들어가요.</p>
            <ul className={styles.list}>
              {page.sections.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        ) : null}
        <Link href="/" className={styles.home}>
          홈으로 가기
        </Link>
      </section>
    </Container>
  );
}
