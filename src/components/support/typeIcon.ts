import type { InquiryType } from "@/data/support";

/** 문의 유형 아이콘 (misc/parts 의 Icon 이름) */
export const TYPE_ICON: Record<InquiryType, "flag" | "check" | "lock" | "pen" | "mail" | "doc"> = {
  bug: "flag",
  data: "check",
  account: "lock",
  idea: "pen",
  biz: "mail",
  privacy: "doc",
};
