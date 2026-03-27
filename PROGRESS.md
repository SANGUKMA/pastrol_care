# 목회계획 에이전트 - 개발 진행 보고서

> 작성일: 2026-03-27
> 빌드 상태: **성공** (TypeScript 에러 0, 14개 라우트 정상)

---

## 1. 프로젝트 개요

| 항목 | 내용 |
|------|------|
| 프로젝트명 | 연간 목회계획 + 설교일정 에이전트 웹앱 (`pastoral-planner`) |
| 프레임워크 | Next.js 16.2 (App Router, Turbopack, React 19) |
| AI | Google Gemini 2.5 Flash (`@google/genai`) |
| DB | SQLite (로컬) + Prisma 7 ORM + `@prisma/adapter-libsql` |
| UI | Tailwind CSS v4 + lucide-react |
| 상태관리 | Zustand (위자드 UI) + TanStack Query (서버 상태) |

---

## 2. Phase별 진행 상태

### Phase 1: 프로젝트 초기화 + 기반 — **완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| globals.css | `src/app/globals.css` | 전례색 6색, 디자인 토큰, 한글 폰트 |
| 타입 정의 (4종) | `src/types/profile.ts`, `liturgical.ts`, `plan.ts`, `sermon.ts` | 전체 도메인 타입 |
| cn 유틸 | `src/lib/utils/cn.ts` | clsx + tailwind-merge |
| 상수 데이터 | `src/lib/utils/constants.ts` | 8교단, 5예배유형, 4규모, 기본 부서 |
| 레이아웃 | `src/components/layout/Header.tsx`, `Sidebar.tsx`, `AppShell.tsx` | 반응형 사이드바 |
| QueryProvider | `src/components/providers/QueryProvider.tsx` | TanStack Query 설정 |
| 루트 레이아웃 | `src/app/layout.tsx` | 한국어, AppShell, Toaster |
| Prisma 설정 | `prisma/schema.prisma` (4 모델), `src/lib/db/prisma.ts` | libsql 어댑터 |

### Phase 2: 교회 프로필 — **완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| Zod 검증 | `src/lib/validations/profile.ts` | 프로필 스키마 |
| API Route | `src/app/api/profile/route.ts` | GET / POST / PUT |
| TanStack Query 훅 | `src/lib/hooks/useProfile.ts` | useProfile, useSaveProfile |
| 프로필 폼 | `src/components/profile/ChurchProfileForm.tsx` | 기본정보, 부서(동적), 예배시간 |
| 프로필 페이지 | `src/app/profile/page.tsx` | 폼 래퍼 |
| 대시보드 | `src/app/page.tsx` | 프로필 요약, 빠른 액션 카드 |

### Phase 3: 교회력 엔진 — **완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| 부활절 계산 | `src/lib/liturgical/calendar.ts` → `calculateEaster()` | Computus 알고리즘 |
| 전체 절기 산출 | `calculateLiturgicalYear()` | 15개 절기 (주현절~성탄절) |
| 절기 판별 | `getLiturgicalSeason()`, `getLiturgicalColor()` | 날짜→절기/전례색 |
| 교단별 필터 | `src/lib/liturgical/denominations.ts` → `filterByDenomination()` | 루터교 15개 ~ 침례교 4개 |

### Phase 4: 연간 목회계획 (7단계 위자드) — **완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| Gemini 클라이언트 | `src/lib/gemini/client.ts` | generateWithSchema, analyzeFile, withRetry |
| 프롬프트 7종 | `src/lib/gemini/prompts/plan.ts` | 비전/진단/분기/KPI/구절/행사/예산 |
| 응답 스키마 7종 | `src/lib/gemini/schemas/plan-schema.ts` | Structured Output JSON Schema |
| API Routes | `src/app/api/plan/route.ts` | GET / POST / PUT / DELETE |
| AI 생성 API | `src/app/api/plan/generate/route.ts` | 7종 type 분기 |
| 파일 업로드 API | `src/app/api/plan/upload/route.ts` | FormData → Gemini 분석 |
| Zustand 스토어 | `src/lib/store/plan-store.ts` | 7단계 위자드 전체 상태 |
| 위자드 컨테이너 | `src/components/plan/PlanWizard.tsx` | Step indicator + 네비게이션 |
| Step 1: 비전 | `src/components/plan/VisionForm.tsx` | 파일업로드 + AI 3후보 + 폼 |
| Step 2: 진단 | `src/components/plan/DiagnosisForm.tsx` | 파일업로드 + AI 진단 + 수정 |
| Step 3: 교회력 | `src/components/plan/LiturgicalCalendar.tsx` | 자동 계산 + 전례색 테이블 |
| Step 4: 분기/월별 | `src/components/plan/QuarterlyThemeEditor.tsx` | AI 생성 + 인라인 편집 |
| Step 5: 부서 KPI | `src/components/plan/DepartmentKPI.tsx` | SMART 목표 + KPI + 증거구절 |
| Step 6: 행사 | `src/components/plan/EventScheduler.tsx` | AI 생성 + 수동 추가/삭제 |
| Step 7: 예산/인력 | `src/components/plan/BudgetStaffPlan.tsx` | 예산표 + 인력 배치 + 파일업로드 |
| 위자드 페이지 | `src/app/plan/page.tsx` | 프로필 연동 + 저장 |
| 계획 상세 | `src/app/plan/[planId]/page.tsx` | 6개 탭 (개요/분기/월별/부서/행사/예산) |

### Phase 5: 설교일정 생성 — **완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| 성경 66권 데이터 | `src/lib/data/bible-books.ts` | 66권 장절 수, parseBibleReference, validateReference |
| 설교 프롬프트 3종 | `src/lib/gemini/prompts/sermon.ts` | 골격/주간예배/새벽예배 |
| 응답 스키마 | `src/lib/gemini/schemas/sermon-schema.ts` | framework, weekly, dawn |
| 배치 생성 엔진 | `src/lib/gemini/batch.ts` | 29회 AsyncGenerator, Rate Limit 대응 |
| 설교 CRUD API | `src/app/api/sermon/route.ts` | GET / PUT |
| SSE 생성 API | `src/app/api/sermon/generate/route.ts` | SSE 스트리밍, maxDuration=300 |
| 설교 설정 페이지 | `src/app/sermon/page.tsx` | 계획 선택, 예배별 방식, 진행률 바 |
| 설교 목록/편집 | `src/app/sermon/[planId]/page.tsx` | 예배별 필터, 인라인 편집 |

### Phase 6-7: 캘린더 뷰 + 문서 내보내기 — **부분 완료**

| 항목 | 파일 | 상태 |
|------|------|------|
| Word 내보내기 | `src/app/api/export/docx/route.ts` | 표지, 비전, 분기, 월별, 설교표 |
| Excel 내보내기 | `src/app/api/export/xlsx/route.ts` | 예배별 시트, 행사 시트 |
| PDF 내보내기 | - | **미구현** (pdfmake 패키지 설치됨) |
| FullCalendar 뷰 | - | **미구현** (패키지 설치됨) |
| Google Calendar | - | **미구현** (패키지 설치됨) |

---

## 3. 라우트 구조

```
Route (app)
┌ ○ /                      # 대시보드
├ ○ /_not-found
├ ƒ /api/export/docx       # Word 내보내기
├ ƒ /api/export/xlsx       # Excel 내보내기
├ ƒ /api/plan              # 목회계획 CRUD
├ ƒ /api/plan/generate     # AI 목회계획 생성 (7종)
├ ƒ /api/plan/upload       # 파일 업로드 + AI 분석
├ ƒ /api/profile           # 교회 프로필 CRUD
├ ƒ /api/sermon            # 설교 CRUD
├ ƒ /api/sermon/generate   # SSE 설교일정 생성 (29회 배치)
├ ○ /plan                  # 7단계 위자드
├ ƒ /plan/[planId]         # 계획 상세 (6탭)
├ ○ /profile               # 교회 프로필 입력
├ ○ /sermon                # 설교일정 설정/생성
└ ƒ /sermon/[planId]       # 설교 목록/편집
```

---

## 4. 파일 구조 (src/ 기준, generated 제외)

```
src/
├── app/
│   ├── layout.tsx, page.tsx, globals.css
│   ├── profile/page.tsx
│   ├── plan/page.tsx
│   ├── plan/[planId]/page.tsx
│   ├── sermon/page.tsx
│   ├── sermon/[planId]/page.tsx
│   └── api/
│       ├── profile/route.ts
│       ├── plan/route.ts
│       ├── plan/generate/route.ts
│       ├── plan/upload/route.ts
│       ├── sermon/route.ts
│       ├── sermon/generate/route.ts
│       ├── export/docx/route.ts
│       └── export/xlsx/route.ts
│
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   ├── plan/
│   │   ├── PlanWizard.tsx
│   │   ├── VisionForm.tsx         (Step 1)
│   │   ├── DiagnosisForm.tsx      (Step 2)
│   │   ├── LiturgicalCalendar.tsx (Step 3)
│   │   ├── QuarterlyThemeEditor.tsx (Step 4)
│   │   ├── DepartmentKPI.tsx      (Step 5)
│   │   ├── EventScheduler.tsx     (Step 6)
│   │   └── BudgetStaffPlan.tsx    (Step 7)
│   ├── profile/
│   │   └── ChurchProfileForm.tsx
│   └── providers/
│       └── QueryProvider.tsx
│
├── lib/
│   ├── data/
│   │   └── bible-books.ts         (66권 장절 데이터 + 검증)
│   ├── db/
│   │   └── prisma.ts              (libsql 어댑터)
│   ├── gemini/
│   │   ├── client.ts              (Gemini SDK 래퍼)
│   │   ├── batch.ts               (29회 배치 엔진)
│   │   ├── prompts/
│   │   │   ├── plan.ts            (목회계획 프롬프트 7종)
│   │   │   └── sermon.ts          (설교 프롬프트 3종)
│   │   └── schemas/
│   │       ├── plan-schema.ts     (응답 스키마 7종)
│   │       └── sermon-schema.ts   (응답 스키마 3종)
│   ├── hooks/
│   │   └── useProfile.ts
│   ├── liturgical/
│   │   ├── calendar.ts            (Computus + 절기 산출)
│   │   └── denominations.ts       (교단별 필터)
│   ├── store/
│   │   └── plan-store.ts          (Zustand 7단계 위자드)
│   ├── utils/
│   │   ├── cn.ts
│   │   └── constants.ts
│   └── validations/
│       └── profile.ts
│
└── types/
    ├── profile.ts
    ├── liturgical.ts
    ├── plan.ts
    └── sermon.ts
```

---

## 5. DB 스키마 (Prisma)

| 모델 | 용도 | 주요 필드 |
|------|------|----------|
| `ChurchProfile` | 교회 프로필 | churchName, denomination, pastorName, departments(JSON), worshipServices(JSON) |
| `AnnualPlan` | 연간 목회계획 | vision, themeVerse, goals, quarterlyThemes, monthlyPlans, departmentPlans, budgetPlan 등 (JSON) |
| `SermonPlan` | 설교계획 메타 | annualPlanId, year, status |
| `Sermon` | 개별 설교 573건 | date, worshipType, title, bibleReference, keyMessage, liturgicalSeason |

---

## 6. 미구현 항목 (추후 작업 필요)

| 항목 | 설명 | 우선순위 |
|------|------|---------|
| PDF 내보내기 | pdfmake 기반, Noto Sans KR 한글 폰트 | 중 |
| FullCalendar 뷰 | 연간/월간 캘린더, 절기 전례색 배경 | 중 |
| Google Calendar 연동 | NextAuth v5 + OAuth + Calendar API | 낮음 |
| 설교 배치 재생성 | 특정 월/분기만 선택 재생성 | 중 |
| 성경 장절 후처리 검증 | 배치 엔진에서 validateReference 호출 연동 | 중 |
| 에러 바운더리 | 전역 에러 처리 + 로딩 스켈레톤 | 낮음 |
| 반응형 최적화 | 모바일 테이블 뷰 개선 | 낮음 |
| Turso 배포 준비 | prisma.config.ts에 Turso URL 전환 | 배포 시 |

---

## 7. 실행 방법

```bash
# 개발 서버
npm run dev

# 빌드
npm run build

# Prisma Studio (DB 확인)
npx prisma studio
```

`.env.local`에 `GEMINI_API_KEY` 설정 필요 (AI 기능 사용 시).
