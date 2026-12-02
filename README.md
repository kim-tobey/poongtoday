# 풍투데이 v2

SOOP · 유튜브 스트리머의 별풍선, 시청자, 방송 랭킹을 보여주는 웹사이트입니다.
Claude Design 프로젝트 **"풍투데이 v2"** 시안을 Next.js로 구현했습니다.

- 디자인 원본 캔버스: https://claude.ai/artifact/YB1A7wo8yhAwrf4xHZNWku

## 실행

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

> npm 캐시 권한 오류(`EACCES ... _cacache`)가 나면 다음 명령으로 한 번 고친 뒤 다시 설치하세요.
> `sudo chown -R $(id -u):$(id -g) ~/.npm`

## 서버 없이 파일로 열기 (index.html 더블클릭)

```bash
npm run build:file
```

프로젝트 폴더(풍투데이 루트)에 `index.html`이 만들어집니다. **`index.html`을 더블클릭**하면 서버 없이
브라우저에서 홈이 바로 열리고, 페이지 이동 · 테마 전환 · 필터 등 모든 기능이 동작합니다.

- **자동 반영**
  - Claude Code로 코드를 고치면, 답변이 끝날 때 자동으로 다시 빌드됩니다 (`.claude/settings.json`의 Stop 훅).
  - 직접 코드를 고칠 때는 `npm run watch:file`을 켜 두면 저장할 때마다 자동으로 다시 빌드됩니다.
  - 바뀐 게 있을 때만 빌드하려면 `node scripts/build-if-changed.mjs`를 실행하세요 (최신이면 바로 끝남).
- 만들어지는 파일: `index.html`(홈)과 모든 화면의 `*.html`(주소의 `/`를 `-`로 바꾼 이름, 예: `soop-broadcast.html`, `streamer-s16.html`),
  그리고 이 파일들이 쓰는 `_next/`, `images/`, `favicon.ico`. 빌드할 때마다 지난 결과를 지우고 새로 만듭니다.
- 다른 컴퓨터로 옮길 때는 위 파일·폴더들을 함께 복사하세요.
- 개발 서버(`npm run dev`)가 켜져 있어도 함께 실행할 수 있습니다 (빌드는 임시 폴더 `.file-build/`에서 따로 합니다).

## 에디터 모드 (수정할 곳 표시하기)

어느 화면에서든 **Shift 를 빠르게 두 번** 누르면 에디터 모드가 켜집니다 (`index.html` 로 연 화면에서도 됩니다).

- 마우스를 올리면 요소가 파란 테두리로 표시되고, 누르면 그 자리에 **수정 메모**를 남길 수 있습니다. 켜진 동안 링크 · 버튼은 눌러도 동작하지 않습니다.
- 남긴 메모는 번호 핀으로 화면에 표시되고, 오른쪽 아래 목록에서 지우거나 핀을 눌러 고칠 수 있습니다. 메모는 이 브라우저에만 저장되어 다른 화면으로 옮겨 다녀도 유지됩니다.
- **전체 복사**를 누르면 "화면 · 요소 · 고칠 내용 · 코드 위치 힌트" 목록이 복사됩니다. Claude 에게 그대로 붙여 넣으면 됩니다.
- 끄기: Shift 두 번 또는 Esc. 입력 칸에 글을 쓰는 중에는 Shift 두 번이 동작하지 않습니다(한글 쌍자음 입력 때문).
- 코드: `src/components/dev/EditMode.tsx`

## 페이지

개편 기획서(프로토타입 v3)의 메뉴 구조를 따릅니다. 모든 화면의 주소 · 제목 · 들어갈 내용 · 만들 단계는
`src/lib/sitemap.ts` 한 곳에 있고, 메뉴 · 푸터 · "준비 중" 화면이 모두 이 파일을 봅니다.

| 메뉴 | 주소 | 상태 |
| --- | --- | --- |
| 홈 · 추천 라이브 | `/` · `/live` | 개편 완료 (2단계) — 지표 · 시간 풍력 TOP 10 · HOT 라이브 · 오늘의 랭킹(플랫폼 탭) · 펀네이션/추천 라이브 · 커뮤니티 |
| SOOP 데이터 | `/soop/data` · `/soop/broadcast` · `/soop/donor` · `/soop/mission` | 완료 (방송 · 큰손 히스토리 탭 동작, 미션 랭킹 3단계) |
| 펀네이션 데이터 | `/funnation/crew` · `/funnation/personal` · `/funnation/donor` | 완료 (3단계) |
| 엑셀 랭킹 | `/excel` | 완료 (SOOP · 펀네이션 · 유튜브 탭, 3단계) |
| 유튜브 · 치지직 (메뉴 밖) | `/youtube/stats·live·donor·channel` · `/chzzk/stats·live·donor` | 완료 (SOOP 화면과 같은 컴포넌트, 3단계) |
| 커뮤니티 · 포인트 상점 · 미니게임 | `/community` (+ 게시판 · 글 · 글쓰기) · `/shop` · `/shop/store` · `/minigame` | 완료 (5단계) |
| 상세 | `/streamer/:id` · `/ch/:id` · `/donor/:id` · `/mission/:id` | 완료 (4단계, 파일 빌드는 예시 s16 · y1 · d1 · m1) |
| 메뉴 밖 화면 | 검색, 내 정보(7탭), 알림, 로그인 · 회원가입, 고객센터, 서비스 상태, 약관 | 완료 (5단계) |

> 서버가 없으므로 로그인 · 글쓰기 · 문의 · 포인트 교환 · SOOP 연동 등은 화면과 예시 데이터로만 동작합니다(입력한 값은 저장되지 않음).

예전 주소(`/stats`, `/soop/donors`, `/youtube`)는 새 주소로 자동 이동합니다 (개발 서버 기준).

## 구조

```
src/
  app/              라우트 (페이지별 page.tsx)
  components/
    layout/         헤더 · 푸터 · 테마 전환
    ui/             공통 컴포넌트 (카드, 세그먼트 탭, LIVE 배지, 아바타 등)
    <페이지>/        페이지 전용 컴포넌트
  data/             목업 데이터 (실제 API로 바꿀 자리, data/README.md 참고)
  lib/              숫자 포맷, SVG 차트 경로 계산
public/images/      시안에서 쓰인 이미지
design-source/      Claude Design에서 받은 시안 원본 (참고용)
```

- 색상은 모두 `src/app/globals.css`의 CSS 변수(디자인 토큰)로 관리합니다.
  색을 바꾸려면 이 파일의 `:root`(다크)와 `[data-theme="light"]`(라이트) 값만 수정하면 됩니다.
- 데이터는 아직 **목업**입니다. 실제 집계 서버가 생기면 `src/data/*.ts`의 `get…()` 함수만 바꾸면 됩니다.

## 시안 원본 보기

```bash
node scripts/serve-design.mjs
```

http://localhost:8765 에서 Claude Design 시안을 그대로 볼 수 있습니다.
