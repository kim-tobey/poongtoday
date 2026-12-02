const nf = new Intl.NumberFormat("ko-KR");

/** 65175866 → "65,175,866" */
export function fmt(n: number) {
  return nf.format(Math.round(n));
}

/** 1940813768 → "19억 4,081만" (원 단위 축약) */
export function fmtKrw(n: number) {
  const eok = Math.floor(n / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  if (eok > 0) return man > 0 ? `${eok}억 ${fmt(man)}만` : `${eok}억`;
  if (man > 0) return `${fmt(man)}만`;
  return fmt(n);
}

/** 분 → "4일 21시간" / "3시간" */
export function fmtDuration(minutes: number) {
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간`;
  return `${minutes}분`;
}

/** 원 금액 → "1억 2,345만" (1만 미만은 "8,400원") */
export function fmtWon(n: number) {
  return n >= 1e4 ? fmtKrw(n) : `${fmt(n)}원`;
}
