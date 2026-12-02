import { LinkTabs } from "@/components/misc/parts";

const ITEMS = [
  { href: "/support", label: "고객센터" },
  { href: "/support/inquiry", label: "문의하기" },
  { href: "/support/notices", label: "공지사항" },
  { href: "/support/updates", label: "업데이트" },
  { href: "/health", label: "서비스 상태" },
];

/** 고객센터 화면 사이 이동 탭 (주소 이동) */
export default function SupportNav({ current }: { current: string }) {
  return <LinkTabs label="고객센터 메뉴" current={current} items={ITEMS} />;
}
