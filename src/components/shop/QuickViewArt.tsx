import Image from "next/image";
import s from "./shop.module.css";

/**
 * SOOP 퀵뷰 이용권 그림 — 조블페이 SOOP 퀵뷰(+) 선물권 상품 그림(300 × 300)에서 조블페이 글자 · 로고를 지우고
 * 파스텔 바탕을 깔아 Topaz 업스케일로 4배 키운 것(960 webp).
 * 누운 파란 카드 + 위에 선 유리 Q 고리(플러스는 분홍 Q + 분홍 +) · 작은 구슬 · 유리 세모.
 * 칸 바탕을 이미지 바탕과 같은 파스텔(퀵뷰 파랑 · 플러스 라벤더)로 두고 가운데에 칸 높이로 올리고, 오른쪽 위에 기간 알약.
 */
export function QuickViewArt({ plus, days, size = "card" }: { plus: boolean; days: number; size?: "card" | "modal" }) {
  const cls = [s.qvArt, plus ? s.qvArtPlus : "", size === "modal" ? s.qvArtModal : ""].filter(Boolean).join(" ");
  return (
    <div className={cls}>
      <Image
        src={plus ? "/images/quickview-plus.webp" : "/images/quickview.webp"}
        alt={`SOOP ${plus ? "퀵뷰 플러스" : "퀵뷰"} ${days}일 이용권`}
        width={960}
        height={960}
        sizes="(max-width: 767px) 60vw, 400px"
        className={s.qvArtImg}
      />
      <span className={s.qvArtDays} aria-hidden="true">
        {days}일
      </span>
    </div>
  );
}
