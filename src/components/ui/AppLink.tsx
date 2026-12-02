import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * 파일로 여는 빌드(npm run build:file)에서는 서버가 없으므로
 * "/soop/broadcast" 같은 주소를 같은 폴더의 "soop-broadcast.html" 파일로 바꿔
 * 일반 <a> 링크로 이동한다. 평소(npm run dev)에는 next/link 그대로 쓴다.
 */
export const FILE_BUILD = process.env.NEXT_PUBLIC_FILE_BUILD === "1";

export function toFileHref(href: string) {
  if (!href.startsWith("/")) return href;
  const [path, rest = ""] = href.split(/(?=[?#])/);
  const name = path === "/" ? "index" : path.slice(1).replace(/\/$/, "").replace(/\//g, "-");
  return `./${name}.html${rest}`;
}

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

export default function AppLink({ href, children, ...rest }: Props) {
  if (FILE_BUILD) {
    return (
      <a href={toFileHref(href)} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}
