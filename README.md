# My Notes

옵시디언 스타일의 개인 메모 + 예산표 웹앱. 로컬 전용 PWA — 데이터는 브라우저(IndexedDB)에 저장되며 JSON 내보내기/불러오기로 기기 간 이동.

## 스택

- Vite + React 18 + TypeScript
- Tailwind CSS + 자체 UI 프리미티브
- Dexie (IndexedDB)
- CodeMirror 6 (마크다운 에디터)
- TanStack Table (예산표)
- vite-plugin-pwa
- TanStack Query, Zustand

## 시작하기

```bash
npm install
npm run dev
```

별도의 환경변수/백엔드 설정 필요 없음.

## 데이터 동작 방식

- 모든 데이터는 브라우저 **IndexedDB** 에 저장 (Dexie). 새로고침/재방문해도 유지.
- 사이드바 하단 **내보내기** → 전체 데이터를 `my-notes-export-YYYY-MM-DD.json` 으로 다운로드.
- 사이드바 하단 **불러오기** → JSON 파일 선택 시:
  1. 현재 데이터를 `my-notes-backup-*.json` 으로 자동 백업 다운로드
  2. 확인 다이얼로그
  3. 선택한 JSON 으로 IndexedDB 를 **교체** (Replace 모드)

다른 PC/모바일에서 작업을 이어가려면 한쪽에서 내보낸 JSON 을 다른 쪽에서 불러오기. 클라우드 동기화는 Drive/Dropbox 등으로 외부에서 직접 관리.

## 빌드

```bash
npm run build
```

`dist/` 디렉토리에 정적 산출물이 생성됩니다.

## GitHub Pages 자동 배포

`.github/workflows/deploy.yml` 가 `main` 브랜치 push 시 자동 빌드/배포합니다.

처음 셋업:

1. GitHub 에 repo 를 만들고 push
2. **Settings → Pages → Source: GitHub Actions** 로 설정
3. push 후 Actions 탭에서 배포 완료 확인 → `https://<USERNAME>.github.io/MemoApp/` 접속

repo 이름이 `MemoApp` 이 아니면 `vite.config.ts` 의 `const base = '/MemoApp/'` 를 그 이름으로 수정.

## 폴더 구조

```
src/
├── main.tsx, App.tsx, index.css
├── pages/         AppPage
├── components/
│   ├── layout/    AppLayout, MobileHeader
│   ├── sidebar/   파일 트리, 컨텍스트 메뉴, 내보내기/불러오기
│   ├── editor/    마크다운 에디터/프리뷰
│   ├── budget/    예산표 (테이블/카드)
│   └── ui/        Button, Dialog, Sheet, Input 프리미티브
├── lib/
│   ├── db/        Dexie 스키마 + folders/files CRUD
│   └── utils/     tree, debounce, format
├── hooks/         useAuth(stub), useFile, useFileTree, useDebouncedSave, useMediaQuery
├── stores/        Zustand UI 상태
└── types/         타입 정의
```

## 알려진 한계

- IndexedDB 는 브라우저별로 격리됨 → 같은 PC 의 다른 브라우저, 시크릿 모드, 다른 기기 간에는 데이터 공유 안 됨. JSON 내보내기/불러오기로 처리.
- 브라우저 데이터 삭제(쿠키/사이트 데이터 정리)에 함께 지워짐. 주기적 내보내기 권장.
- 백링크/그래프 뷰, 첨부파일 업로드는 미구현.
