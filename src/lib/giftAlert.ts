/** 후원 알림 설정 (헤더 ⚙ → 홈 오른쪽 아래 후원 알림). 이 브라우저에만 저장 — 서버 없음 */
export interface GiftAlertSettings {
  on: boolean;
  /** 이 개수 이상 후원만 알린다 */
  min: number;
  /** 한 알림이 보이는 시간(초) */
  sec: number;
  /** 한 번에 보이는 수 */
  max: number;
}

export const GIFT_ALERT_KEY = "ptd-gift-alert";
export const GIFT_ALERT_EVENT = "ptd-gift-alert-change";
export const GIFT_ALERT_DEFAULT: GiftAlertSettings = { on: true, min: 1, sec: 8, max: 2 };

export function readGiftAlert(): GiftAlertSettings {
  try {
    const raw = localStorage.getItem(GIFT_ALERT_KEY);
    if (!raw) return GIFT_ALERT_DEFAULT;
    return { ...GIFT_ALERT_DEFAULT, ...(JSON.parse(raw) as Partial<GiftAlertSettings>) };
  } catch {
    return GIFT_ALERT_DEFAULT;
  }
}

export function saveGiftAlert(v: GiftAlertSettings) {
  try {
    localStorage.setItem(GIFT_ALERT_KEY, JSON.stringify(v));
  } catch {
    /* 저장이 막혀 있어도 이번 화면에는 적용 */
  }
  window.dispatchEvent(new CustomEvent<GiftAlertSettings>(GIFT_ALERT_EVENT, { detail: v }));
}
