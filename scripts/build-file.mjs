// 서버 없이 index.html을 더블클릭해서 열 수 있는 정적 사이트를 프로젝트 맨 위 폴더에 만든다.
//
//   npm run build:file   →   프로젝트 폴더의 index.html 을 열면 된다
//
// 1) 프로젝트를 임시 폴더(.file-build/)에 복사해 FILE_BUILD=1 로 Next.js 정적 빌드
//    → 실행 중인 개발 서버(npm run dev)의 .next 폴더를 건드리지 않는다
// 2) 모든 페이지를 한 폴더에 평평하게 둔다 (soop/broadcast.html → soop-broadcast.html)
//    → 모든 파일 경로를 "./" 하나로 맞출 수 있다
// 3) 절대 경로(/_next, /images)를 상대 경로(./_next, ./images)로 바꾼다
import { execSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rename, rm, stat, symlink, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const work = join(root, ".file-build");
const out = join(work, ".next-file"); // output: "export" + distDir → 결과가 여기로 나온다
const site = join(root, "site"); // 예전 결과 폴더 (있으면 지운다)
const PREFIX = "https://ptd-file-build.invalid";

console.log("▶ 정적 빌드 중…");
await rm(work, { recursive: true, force: true });
await mkdir(work, { recursive: true });
for (const name of ["src", "public", "package.json", "next.config.ts", "tsconfig.json", "next-env.d.ts", "eslint.config.mjs"]) {
  await cp(join(root, name), join(work, name), { recursive: true });
}
await symlink(join(root, "node_modules"), join(work, "node_modules"), "dir");
execSync("npx next build", { cwd: work, stdio: "inherit", env: { ...process.env, FILE_BUILD: "1" } });

async function walk(dir) {
  const files = [];
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) files.push(...(await walk(p)));
    else files.push(p);
  }
  return files;
}

/**
 * 페이지 데이터(self.__next_f.push([1,"…"]))는 여러 조각으로 나뉘어 있어
 * 경로 문자열이 조각 경계에서 잘릴 수 있다. 조각을 이어 붙여 바꾼 뒤 하나로 다시 넣는다.
 */
function rewritePayload(html) {
  const re = /<script>self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)<\/script>/g;
  const parts = [...html.matchAll(re)];
  if (parts.length === 0) return html;
  let data = parts.map((m) => JSON.parse(m[1])).join("");
  data = data.split(`${PREFIX}/`).join("./").split(PREFIX).join(".").replace(/(["'])\/images\//g, "$1./images/").replace(/(["'])\/favicon\.ico/g, "$1./favicon.ico");
  // 폰트 미리 불러오기 힌트 제거 (폰트는 CSS에 직접 넣으므로 필요 없고, file://에서는 오류가 난다)
  data = data.replace(/^[0-9a-f]*:HL\[[^\n]*"font"[^\n]*\n/gm, "");
  const merged = `<script>self.__next_f.push([1,${JSON.stringify(data).replace(/</g, "\\u003c")}])</script>`;
  let first = true;
  return html.replace(re, () => {
    if (!first) return "";
    first = false;
    return merged;
  });
}

// 2) 하위 폴더의 페이지(html)를 최상위로 옮긴다
for (const file of await walk(out)) {
  const rel = relative(out, file);
  if (!rel.endsWith(".html") || !rel.includes(sep) || rel.startsWith("_next")) continue;
  await rename(file, join(out, rel.split(sep).join("-")));
}

// 3) 경로 바꾸기
const TEXT = /\.(html|js|css|txt|json)$/;
for (const file of await walk(out)) {
  if (!TEXT.test(file)) continue;
  let s = await readFile(file, "utf8");
  const before = s;
  if (file.endsWith(".html")) s = rewritePayload(s);
  s = s.split(`${PREFIX}/`).join("./").split(PREFIX).join(".");
  // 이미지 경로: HTML 속성, JS 문자열, RSC 데이터(이스케이프된 따옴표) 모두
  s = s.replace(/(["'`(]|\\")\/images\//g, "$1./images/");
  s = s.replace(/(["'`(]|\\")\/favicon\.ico/g, "$1./favicon.ico"); // 탭 아이콘
  if (file.endsWith(".html")) {
    s = s.replace(/<link rel="preload" href="[^"]*" as="font"[^>]*\/>/g, "");
  }
  if (file.endsWith(".css")) {
    // file://로 열면 브라우저가 폰트 파일 읽기를 막으므로(CORS) 본문 폰트(스포카 3개 ≈ 540KB)는 CSS 안에 직접 넣는다.
    // 토스페이스(이모지, 12개 ≈ 14MB)는 너무 커서 파일로 둔다 — 웹 주소로 열면 받아지고, 파일로 열면 기기 이모지로 보인다.
    const fonts = [...new Set([...s.matchAll(/url\(\.\/_next\/static\/media\/([^)]+\.woff2)\)/g)].map((m) => m[1]))].filter((n) => /spoqa/i.test(n));
    for (const name of fonts) {
      const b64 = (await readFile(join(out, "_next/static/media", name))).toString("base64");
      s = s.split(`url(./_next/static/media/${name})`).join(`url(data:font/woff2;base64,${b64})`);
    }
    // 그 밖의 CSS 경로는 CSS 파일 위치(_next/static/css) 기준
    s = s.split("url(./_next/").join("url(../../../_next/");
  }
  if (s !== before) await writeFile(file, s);
}

// 4) 결과를 프로젝트 맨 위 폴더(풍투데이 루트)에 둔다 → poongtoday/index.html
//    페이지(*.html), 스크립트·스타일(_next/), 이미지(images/)만 옮기고
//    서버용 데이터(*.txt), 404 페이지는 파일로 열 때 쓰지 않으므로 옮기지 않는다.
const pages = (await readdir(out)).filter((n) => n.endsWith(".html") && n !== "404.html");
const outputs = [...pages, "_next", "images", "favicon.ico"];
// 지난 빌드 결과 지우기 — 루트의 *.html 은 모두 이 스크립트가 만든 것 (주소가 바뀌어 사라진 페이지 포함)
const oldPages = (await readdir(root)).filter((n) => n.endsWith(".html"));
for (const name of ["_next", "images", "favicon.ico", ...oldPages]) {
  await rm(join(root, name), { recursive: true, force: true });
}
for (const name of outputs) {
  await cp(join(out, name), join(root, name), { recursive: true });
}
await rm(site, { recursive: true, force: true }); // 예전 방식(site/ 폴더) 결과 정리
await rm(work, { recursive: true, force: true });

console.log(`\n✔ 완료: 프로젝트 폴더의 index.html 을 더블클릭해서 여세요. (${pages.join(", ")})`);
