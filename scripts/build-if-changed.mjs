// 코드가 루트 index.html보다 새로우면(=고친 뒤 아직 빌드 안 했으면) npm run build:file 을 실행한다.
//
//   node scripts/build-if-changed.mjs          한 번 확인하고 필요하면 빌드
//   node scripts/build-if-changed.mjs --watch  파일을 저장할 때마다 자동으로 빌드 (npm run watch:file)
//
// Claude Code의 Stop 훅(.claude/settings.json)도 이 스크립트를 쓴다 → Claude가 코드를 고치면 답변이 끝날 때 자동 반영.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync, watch } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES = ["src", "public", "next.config.ts", "scripts/build-file.mjs"];
const hookMode = process.argv.includes("--hook");

function newestMtime(path) {
  if (!existsSync(path)) return 0;
  const st = statSync(path);
  if (!st.isDirectory()) return st.mtimeMs;
  let max = 0;
  for (const name of readdirSync(path)) max = Math.max(max, newestMtime(join(path, name)));
  return max;
}

function isStale() {
  const built = join(root, "index.html");
  if (!existsSync(built)) return true;
  const builtAt = statSync(built).mtimeMs;
  return SOURCES.some((p) => newestMtime(join(root, p)) > builtAt);
}

function build() {
  const r = spawnSync("npm", ["run", "build:file"], { cwd: root, stdio: hookMode ? "pipe" : "inherit", encoding: "utf8" });
  return r.status === 0 ? null : (r.stderr || r.stdout || "").split("\n").filter(Boolean).slice(-8).join("\n");
}

if (process.argv.includes("--watch")) {
  console.log("👀 src/, public/ 을 지켜보는 중… 저장하면 index.html 이 자동으로 다시 만들어집니다. (끝내려면 Ctrl+C)");
  if (isStale()) build();
  let timer = null;
  let running = false;
  const trigger = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (running) return trigger();
      running = true;
      console.log(`\n↻ 변경 감지 (${new Date().toLocaleTimeString("ko-KR")}) — 다시 빌드합니다`);
      const err = build();
      running = false;
      console.log(err ? `✖ 빌드 실패\n${err}` : "✔ index.html 갱신 완료");
    }, 800); // 여러 파일을 한꺼번에 저장해도 한 번만 빌드
  };
  for (const p of ["src", "public"]) watch(join(root, p), { recursive: true }, trigger);
  watch(join(root, "next.config.ts"), trigger);
} else if (!isStale()) {
  if (hookMode) process.stdout.write("{}");
  else console.log("✔ index.html 이 이미 최신입니다.");
} else {
  const err = build();
  if (hookMode) {
    process.stdout.write(
      JSON.stringify({
        systemMessage: err ? `풍투데이 index.html 자동 빌드 실패:\n${err}` : "풍투데이 index.html을 최신 코드로 다시 만들었습니다.",
      }),
    );
  } else if (err) {
    console.error(`✖ 빌드 실패\n${err}`);
    process.exit(1);
  }
}
