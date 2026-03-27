# 개발 워크플로: 연간 목회계획 + 설교일정 에이전트

---

## 개발 순서 전체 흐름

```
Phase 1: 프로젝트 초기화 + 기반
  │
  ├─ 1-1. Next.js 프로젝트 생성
  ├─ 1-2. 패키지 설치
  ├─ 1-3. Prisma 7 + SQLite 설정 (확장 스키마)
  ├─ 1-4. shadcn/ui 초기화 + 공용 레이아웃
  ├─ 1-5. 타입 정의 (분기별 주제, 증거구절, 예산 등 추가)
  └─ 1-6. 환경변수 설정
  │
Phase 2: 교회 프로필
  │
  ├─ 2-1. 상수 데이터 (교단, 예배유형, 증거구절 예시)
  ├─ 2-2. API Route (/api/profile)
  ├─ 2-3. 프로필 입력 폼 UI
  └─ 2-4. 대시보드 페이지
  │
Phase 3: 교회력 엔진
  │
  ├─ 3-1. 부활절 계산 (Computus)
  ├─ 3-2. 전체 절기 날짜 산출
  ├─ 3-3. 교단별 절기 필터
  └─ 3-4. 단위 테스트
  │
Phase 4: 연간 목회계획 (7단계 위자드) ★ 핵심 확장
  │
  ├─ 4-1. Gemini 클라이언트 (@google/genai)
  ├─ 4-2. 파일 업로드 엔진 (PDF/DOCX/XLSX/CSV/이미지 → Gemini 분석)
  ├─ 4-3. 목회계획 프롬프트 (비전/진단/주제/KPI/행사/예산 7종)
  ├─ 4-4. API Routes (/api/plan/generate, upload, diagnose)
  ├─ 4-5. 위자드 UI — 7단계:
  │    Step 1: 비전/사명/핵심가치 (폼+파일업로드)
  │    Step 2: 전년도 성과/진단 (파일업로드→AI분석)
  │    Step 3: 교회력 절기 확인 (자동계산)
  │    Step 4: 분기별/월별 주제 (AI생성→사용자수정)
  │    Step 5: 부서별 목표/KPI(SMART) + 성경 증거구절 매핑
  │    Step 6: 프로그램/캘린더/행사
  │    Step 7: 예산/자원/인력
  ├─ 4-6. 증거구절 매핑 UI (BibleVerseMapper)
  └─ 4-7. 계획 상세/편집 페이지 (분기별/예산/KPI 탭 추가)
  │
Phase 5: 설교일정 생성
  │
  ├─ 5-1. 성경 장절 검증 데이터 (개역개정 66권)
  ├─ 5-2. 설교 프롬프트 (분기별 주제 연동, 의미단락 분할)
  ├─ 5-3. 배치 생성 엔진 (29회 호출)
  ├─ 5-4. SSE API Route (/api/sermon/generate)
  ├─ 5-5. 설교 설정 UI
  ├─ 5-6. 설교 목록/편집 UI
  └─ 5-7. 배치 재생성 기능
  │
Phase 6: 캘린더 뷰
  │
  ├─ 6-1. FullCalendar 연동
  ├─ 6-2. 연간/월간 뷰
  └─ 6-3. 절기 전례색 + 이벤트 표시
  │
Phase 7: 문서 내보내기
  │
  ├─ 7-1. Word 생성기 (증거구절, KPI, 예산표 포함)
  ├─ 7-2. Excel 생성기 (KPI 시트, 예산 시트 추가)
  └─ 7-3. PDF 생성기 (pdfmake)
  │
Phase 8: Google Calendar 연동
  │
  ├─ 8-1. NextAuth v5 + Google OAuth (proxy.ts)
  ├─ 8-2. Calendar API 래퍼 + 리프레시 토큰 자동 갱신
  └─ 8-3. 동기화 UI + API
  │
Phase 9: 마무리
  │
  ├─ 9-1. 에러 처리 + 로딩 상태
  ├─ 9-2. 반응형 레이아웃
  └─ 9-3. 배포 준비 (Turso 전환)
```

---

## Phase 1: 프로젝트 초기화 + 기반

### 1-1. Next.js 프로젝트 생성

**명령어:**
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

**확인:** `npm run dev` → localhost:3000 접속 가능

---

### 1-2. 패키지 설치

**핵심 패키지 (순서대로):**
```bash
# DB (Prisma 7 + Turso 어댑터)
npm install @prisma/client @prisma/adapter-libsql
npm install -D prisma

# AI (신규 SDK - 구 @google/generative-ai는 지원 종료)
npm install @google/genai

# 상태관리
npm install zustand @tanstack/react-query

# UI 보조
npm install class-variance-authority clsx tailwind-merge
npm install lucide-react sonner

# 날짜
npm install date-fns

# 문서 생성 (PDF: pdfmake 사용 - @react-pdf/renderer는 Next.js 서버사이드 호환 문제)
npm install docx exceljs pdfmake file-saver

# Google 연동
npm install googleapis next-auth@5

# 검증
npm install zod

# 캘린더
npm install @fullcalendar/core @fullcalendar/react @fullcalendar/daygrid @fullcalendar/interaction

# 타입
npm install -D @types/file-saver @types/pdfmake
```

**확인:** `npm run build` 에러 없음

---

### 1-3. Prisma + SQLite 설정

**작업:**

| 순서 | 파일 | 작업 내용 |
|------|------|-----------|
| 1 | - | `npx prisma init --datasource-provider sqlite` |
| 2 | `.env` | `DATABASE_URL="file:./dev.db"` 확인 |
| 3 | `prisma/schema.prisma` | 전체 스키마 작성 (아래 참조) |
| 4 | - | `npx prisma migrate dev --name init` |
| 5 | `src/lib/db/prisma.ts` | Prisma 클라이언트 싱글톤 작성 |

**Prisma 7 변경사항:**
```prisma
generator client {
  provider        = "prisma-client"         // v7: "prisma-client" (구: "prisma-client-js")
  output          = "../src/generated/prisma" // v7: 명시적 output 경로 필요
  previewFeatures = ["driverAdapters"]       // Turso 어댑터용
}
```

**스키마 작성 내용 (Phase 1에서 전체 작성):**
```
model ChurchProfile { ... }
model AnnualPlan { ... }
model SermonPlan { ... }
model Sermon { ... }
```

> 전체 테이블을 Phase 1에서 한번에 정의한다. 마이그레이션을 반복하지 않기 위함.

**확인:** `npx prisma studio` → 브라우저에서 빈 테이블 확인

---

### 1-4. shadcn/ui 초기화 + 공용 레이아웃

**작업:**

| 순서 | 파일 | 작업 내용 |
|------|------|-----------|
| 1 | - | `npx shadcn@latest init` |
| 2 | - | `npx shadcn@latest add button card input select dialog tabs badge progress toast` |
| 3 | `src/app/layout.tsx` | 루트 레이아웃 (Header, Sidebar, Main) |
| 4 | `src/components/layout/Header.tsx` | 앱 헤더 (로고, 네비게이션) |
| 5 | `src/components/layout/Sidebar.tsx` | 사이드바 (메뉴: 대시보드, 프로필, 목회계획, 설교일정) |
| 6 | `src/app/globals.css` | Tailwind v4 CSS 설정 + 한글 폰트 |

**Tailwind CSS v4 설정 (tailwind.config.ts 불필요):**
```css
/* src/app/globals.css */
@import "tailwindcss";

@theme {
  --font-sans: 'Pretendard', 'Noto Sans KR', sans-serif;
  --color-primary: oklch(0.55 0.15 250);
  --color-liturgical-purple: oklch(0.45 0.15 300);
  --color-liturgical-white: oklch(0.98 0.01 90);
  --color-liturgical-red: oklch(0.55 0.22 25);
  --color-liturgical-green: oklch(0.55 0.15 145);
}
```

**확인:** localhost:3000에서 레이아웃 골격 표시

---

### 1-5. 타입 정의

**작업:**

| 파일 | 내용 |
|------|------|
| `src/types/profile.ts` | Denomination, ChurchProfile, Department, WorshipService, WorshipType |
| `src/types/liturgical.ts` | LiturgicalSeason, LiturgicalEvent, LiturgicalColor |
| `src/types/plan.ts` | AnnualPlan, MonthlyPlan, PlannedEvent, EventCategory, DepartmentPlan |
| `src/types/sermon.ts` | SermonPlan, Sermon, SermonSeries, GenerationStatus |

**확인:** `npm run build` 타입 에러 없음

---

### 1-6. 환경변수 설정

**작업:**

| 파일 | 내용 |
|------|------|
| `.env.local` | `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `DATABASE_URL` |
| `.env.example` | 키 이름만 기재 (값 비움), Turso 변수 포함 |
| `.gitignore` | `.env.local`, `prisma/dev.db`, `src/generated/` 추가 확인 |

```env
# .env.local
GEMINI_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=file:./dev.db

# 프로덕션 (Turso)
# TURSO_DATABASE_URL=libsql://your-db.turso.io
# TURSO_AUTH_TOKEN=your-token
```

---

### Phase 1 완료 기준

- [ ] `npm run dev` 정상 구동
- [ ] localhost:3000에 레이아웃 (Header + Sidebar + 빈 메인) 표시
- [ ] Prisma Studio에서 4개 테이블 확인 가능
- [ ] 타입 빌드 에러 없음

---

## Phase 2: 교회 프로필

### 2-1. 상수 데이터

| 파일 | 내용 |
|------|------|
| `src/lib/utils/constants.ts` | DENOMINATIONS 배열 (8개 교단 코드/이름/교회력준수도), WORSHIP_TYPES 배열, CHURCH_SIZES 배열 |

---

### 2-2. API Route

| 파일 | Method | 동작 |
|------|--------|------|
| `src/app/api/profile/route.ts` | GET | 프로필 조회 (첫 번째 레코드) |
| | POST | 프로필 생성 |
| | PUT | 프로필 수정 |

**의존:** `src/lib/db/prisma.ts`, Zod 검증 스키마

---

### 2-3. 프로필 입력 폼 UI

| 파일 | 내용 |
|------|------|
| `src/app/profile/page.tsx` | 프로필 페이지 (폼 래퍼) |
| `src/components/profile/ChurchProfileForm.tsx` | 메인 폼 (교회명, 목사명, 규모, 교인수) |
| `src/components/profile/DenominationSelect.tsx` | 교단 드롭다운 (8개, 교회력 준수도 표시) |
| `src/lib/hooks/useProfile.ts` | TanStack Query 훅 (조회/저장) |

**구현 순서:** constants.ts → API route → hooks → UI 컴포넌트 → page.tsx

---

### 2-4. 대시보드

| 파일 | 내용 |
|------|------|
| `src/app/page.tsx` | 프로필 요약 카드, 목회계획 목록, 빠른 액션 버튼 |

---

### Phase 2 완료 기준

- [ ] 프로필 입력 → 저장 → DB 반영 확인
- [ ] 대시보드에서 저장된 프로필 표시
- [ ] 교단 8개 모두 선택 가능

---

## Phase 3: 교회력 엔진

> **이 Phase는 UI 없이 순수 로직만 구현한다. Gemini API 호출 없음.**

### 3-1. 부활절 계산

| 파일 | 함수 | 설명 |
|------|------|------|
| `src/lib/liturgical/calendar.ts` | `calculateEaster(year: number): Date` | Computus 알고리즘 |

**테스트 케이스:**
```
2026 → 4월 5일
2027 → 3월 28일
2028 → 4월 16일
2029 → 4월 1일
2030 → 4월 21일
```

---

### 3-2. 전체 절기 날짜 산출

| 파일 | 함수 | 설명 |
|------|------|------|
| `src/lib/liturgical/calendar.ts` | `calculateLiturgicalYear(year: number): LiturgicalEvent[]` | 연간 절기 목록 생성 |
| `src/lib/liturgical/seasons.ts` | 절기 상수 정의 | 이름, 전례색, 이동축일 여부 |

**산출 절기 목록 (계산 규칙):**

| 절기 | 계산식 | 비고 |
|------|--------|------|
| 주현절 | 1월 6일 | 고정 |
| 재의 수요일 (사순절 시작) | 부활절 - 46일 | |
| 종려주일 | 부활절 - 7일 | |
| 성금요일 | 부활절 - 2일 | |
| 부활절 | Computus | |
| 승천일 | 부활절 + 39일 | |
| 성령강림절 | 부활절 + 49일 | |
| 삼위일체주일 | 부활절 + 56일 | |
| 추수감사절 | 11월 셋째 주일 | 한국 관행 |
| 종교개혁주일 | 10/31 근접 주일 | |
| 대림절 1주 | 12/25 포함 주일 - 4주 | |
| 대림절 2주 | 대림절 1주 + 7일 | |
| 대림절 3주 | 대림절 1주 + 14일 | |
| 대림절 4주 | 대림절 1주 + 21일 | |
| 성탄절 | 12월 25일 | 고정 |

**추가 함수:**
| 함수 | 설명 |
|------|------|
| `getLiturgicalSeason(date: Date, events: LiturgicalEvent[]): LiturgicalSeason` | 특정 날짜의 절기 반환 |
| `getLiturgicalColor(season: LiturgicalSeason): LiturgicalColor` | 절기의 전례색 반환 |

---

### 3-3. 교단별 절기 필터

| 파일 | 내용 |
|------|------|
| `src/lib/liturgical/denominations.ts` | 교단별 절기 준수 설정 (어떤 교단이 어떤 절기를 준수하는지) |

**함수:**
```
filterByDenomination(events: LiturgicalEvent[], denomination: Denomination): LiturgicalEvent[]
```

---

### 3-4. 단위 테스트

**테스트 대상:**
- `calculateEaster`: 5개년 검증
- `calculateLiturgicalYear`: 2027년 전체 절기 날짜 수동 검증
- `filterByDenomination`: 침례교(최소) vs 루터교(완전) 필터 결과 비교

**확인:** 테스트 전부 통과

---

### Phase 3 완료 기준

- [ ] `calculateEaster(2027)` → 2027-03-28 반환
- [ ] `calculateLiturgicalYear(2027)` → 15개 이상 절기 이벤트 반환
- [ ] 교단별 필터 동작 (루터교 15개 vs 침례교 3~4개)
- [ ] 단위 테스트 통과

---

## Phase 4: 연간 목회계획 (7단계 위자드) ★ 핵심

### 4-1. Gemini 클라이언트

| 파일 | 내용 |
|------|------|
| `src/lib/gemini/client.ts` | GoogleGenAI 초기화, 공용 generate 함수, 파일 분석 함수 |

**구현 (신규 SDK `@google/genai`):**
```typescript
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Structured Output 생성
async function generateWithSchema<T>(prompt: string, schema: object): Promise<T> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
    },
  });
  return JSON.parse(response.text) as T;
}

// 파일 업로드 + 분석 (PDF/DOCX/XLSX/이미지)
async function analyzeFile(file: Buffer, mimeType: string, prompt: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      { inlineData: { data: file.toString('base64'), mimeType } },
      { text: prompt },
    ],
  });
  return response.text;
}
```

- 모델: `gemini-2.5-flash`
- `responseMimeType` + `responseSchema` 반드시 함께 사용
- Free Tier: 10 RPM → 배치 간 딜레이 로직 포함

---

### 4-2. 파일 업로드 엔진

| 파일 | 내용 |
|------|------|
| `src/app/api/plan/upload/route.ts` | 파일 수신 → Gemini 분석 → 결과 반환 |
| `src/components/plan/FileUploader.tsx` | 드래그앤드롭 파일 업로드 UI |

**지원 형식:** PDF, DOCX, XLSX, CSV, PNG, JPG
**처리 흐름:**
```
파일 업로드 → FormData로 API 전송
  → API Route에서 Buffer 추출
  → Gemini analyzeFile() 호출
  → 분석 결과(요약/핵심 데이터) JSON 반환
  → 클라이언트에서 위자드 상태에 반영
```

---

### 4-3. 목회계획 프롬프트 (7종)

| 파일 | 내용 |
|------|------|
| `src/lib/gemini/prompts/plan.ts` | 7종 프롬프트 템플릿 |
| `src/lib/gemini/schemas/plan-schema.ts` | 각 프롬프트의 응답 JSON Schema |

| # | 프롬프트 | 입력 | 출력 | 호출 시점 |
|---|----------|------|------|-----------|
| 1 | 비전 추천 | 교단, 규모, 업로드 파일 분석 결과 | 비전 3후보 + 성구 + 목표 | Step 1 "AI 추천" |
| 2 | 전년도 진단 | 업로드 파일 (보고서, 통계) | 성과 요약, 개선 과제, 강약점 | Step 2 자동 |
| 3 | 분기/월별 주제 | 비전, 절기, 진단 결과 | 4분기 주제 + 12개월 주제/성구/방향 | Step 4 자동 |
| 4 | 부서 KPI | 부서 목록, 비전, 주제, 진단 | 부서별 SMART 목표 + KPI | Step 5 자동 |
| 5 | 증거구절 매핑 | 목표/전략 항목 | 항목별 성경 구절 + 신학적 연결 | Step 5 자동 |
| 6 | 행사/프로그램 | 비전, 주제, 부서, 규모 | 연간 행사 목록 (20~30개) | Step 6 자동 |
| 7 | 예산/인력 | 부서, 행사, 업로드 예산안 | 예산표 초안, 인력 배치 제안 | Step 7 자동 |

---

### 4-4. API Routes

| 파일 | Method | 동작 |
|------|--------|------|
| `src/app/api/plan/route.ts` | GET | 목회계획 목록/상세 조회 |
| | POST | 목회계획 저장 |
| | PUT | 목회계획 수정 |
| | DELETE | 목회계획 삭제 |
| `src/app/api/plan/generate/route.ts` | POST | AI 생성 (type으로 7종 구분) |
| `src/app/api/plan/upload/route.ts` | POST | 파일 업로드 + AI 분석 |
| `src/app/api/plan/diagnose/route.ts` | POST | 전년도 진단 분석 |

**generate API 요청 body:**
```json
{
  "type": "vision" | "quarterly" | "kpi" | "verses" | "events" | "budget",
  "profileId": "...",
  "year": 2027,
  "context": { ... }
}
```

---

### 4-5. 위자드 UI (7단계)

| 파일 | Step | 내용 |
|------|------|------|
| `src/app/plan/page.tsx` | - | 위자드 페이지 |
| `src/components/plan/PlanWizard.tsx` | - | 7단계 위자드 컨테이너 (Step 전환, 진행 표시) |
| `src/components/plan/VisionForm.tsx` | **1** | 비전/사명/핵심가치 입력 + 파일 업로드 + AI 추천 |
| `src/components/plan/DiagnosisForm.tsx` | **2** | 전년도 성과/진단 파일 업로드 → AI 분석 결과 표시 |
| `src/components/plan/LiturgicalCalendar.tsx` | **3** | 교회력 절기 자동 계산 표시, 사용자 검토 |
| `src/components/plan/QuarterlyThemeEditor.tsx` | **4** | 4분기 주제 + 12개월 주제/성구/방향 (AI 생성→수정) |
| `src/components/plan/DepartmentKPI.tsx` | **5** | 부서별 SMART 목표 + KPI + 증거구절 매핑 |
| `src/components/plan/EventScheduler.tsx` | **6** | 행사/프로그램 배치 (드래그앤드롭) |
| `src/components/plan/BudgetStaffPlan.tsx` | **7** | 예산표 + 인력 배치 (파일 업로드 + AI 분석) |
| `src/components/plan/FileUploader.tsx` | 공용 | 드래그앤드롭 파일 업로드 (Step 1,2,7에서 사용) |
| `src/components/plan/BibleVerseMapper.tsx` | 공용 | 증거구절 매핑 UI (Step 5에서 사용) |
| `src/lib/hooks/usePlan.ts` | - | TanStack Query 훅 |
| `src/lib/store/plan-store.ts` | - | Zustand (7단계 위자드 상태) |

**구현 순서:**
```
store → hooks → FileUploader → BibleVerseMapper
  → VisionForm(S1) → DiagnosisForm(S2) → LiturgicalCalendar(S3)
  → QuarterlyThemeEditor(S4) → DepartmentKPI(S5)
  → EventScheduler(S6) → BudgetStaffPlan(S7)
  → PlanWizard → page.tsx
```

---

### 4-6. 계획 상세/편집 페이지

| 파일 | 내용 |
|------|------|
| `src/app/plan/[planId]/page.tsx` | 탭 구조: 개요 / 분기별 / 월별 / 부서별(KPI) / 행사 / 예산 |
| `src/components/plan/PlanOverview.tsx` | 개요 탭 (비전, 성구, 목표, 절기, 전년도 진단 요약) |
| `src/components/plan/QuarterlyDetail.tsx` | 분기별 탭 (4분기 주제 + 월별 상세) |
| `src/components/plan/MonthlyDetail.tsx` | 월별 탭 (12개월, 증거구절 포함) |
| `src/components/plan/DepartmentPlanView.tsx` | 부서별 탭 (SMART 목표, KPI, 증거구절) |
| `src/components/plan/EventList.tsx` | 행사 탭 |
| `src/components/plan/BudgetView.tsx` | 예산 탭 (예산표, 인력 배치) |

---

### Phase 4 완료 기준

- [ ] 7단계 위자드 전체 동작
- [ ] Step 1: 파일 업로드 → AI 분석 + 비전 추천
- [ ] Step 2: 전년도 파일 업로드 → 진단 분석 결과 표시
- [ ] Step 3: 교회력 절기 자동 계산 표시
- [ ] Step 4: 4분기 + 12개월 주제 AI 생성 + 수정
- [ ] Step 5: 부서별 SMART 목표 + KPI + 증거구절 매핑
- [ ] Step 6: 행사 배치 + 드래그앤드롭
- [ ] Step 7: 예산 + 인력 AI 생성 + 파일 업로드
- [ ] 위자드 완료 → DB 저장 → 상세 페이지 (6개 탭) 확인

---

### Phase 4 완료 기준

- [ ] 위자드 4단계 전체 동작
- [ ] Step 1: 비전 AI 추천 → 3개 후보 표시
- [ ] Step 2: 교회력 절기 자동 계산 표시
- [ ] Step 3: 월별 계획 AI 생성 + 인라인 수정
- [ ] Step 4: 행사/부서 계획 AI 생성 + 수정
- [ ] 위자드 완료 → DB 저장 → 상세 페이지에서 확인

---

## Phase 5: 설교일정 생성

> **가장 복잡한 Phase. 배치 엔진이 핵심.**

### 5-1. 성경 장절 검증 데이터

| 파일 | 내용 |
|------|------|
| `src/lib/data/bible-books.ts` | 66권 성경: 책이름(한/영), 장 수, 각 장별 절 수 |
| `src/lib/utils/bible-validation.ts` | `validateReference(ref: string): boolean` — 장절 존재 여부 검증 |

**예시 데이터 구조:**
```typescript
{ name: "창세기", chapters: [31, 25, 24, 26, ...] }  // chapters[0] = 1장의 절 수
```

**구현 순서:** 이 파일을 먼저 만든다. 배치 엔진의 후처리에서 사용.

---

### 5-2. 설교 프롬프트 템플릿

| 파일 | 내용 |
|------|------|
| `src/lib/gemini/prompts/sermon.ts` | 골격 프롬프트, 주간예배 프롬프트, 새벽예배 프롬프트 |
| `src/lib/gemini/schemas/sermon-schema.ts` | 각 프롬프트의 응답 JSON Schema |

**프롬프트 3종:**

| 프롬프트 | 용도 | 호출 수 |
|----------|------|---------|
| `buildFrameworkPrompt()` | Phase A: 52주 골격 | 1회 |
| `buildWeeklySermonPrompt(worshipType, quarter)` | Phase B: 주간예배 분기별 | 16회 |
| `buildDawnSermonPrompt(month)` | Phase C: 새벽예배 월별 | 12회 |

**각 프롬프트에 전달하는 컨텍스트:**

```
Phase A 입력:
  - 교회 프로필 (교단, 규모)
  - 연간 비전/주제/목표
  - 교회력 절기 (이름 + 정확한 날짜)
  - 12개월 월별 주제
  - 예배별 설교 방식 설정 요약

Phase B 입력:
  - Phase A 결과 (52주 골격)
  - 해당 예배의 설교 방식 (강해/주제별/교회력)
  - 강해설교 시: 성경책, 시작 장절, 이전 분기 마지막 위치
  - 해당 분기 절기 목록 (날짜 포함)
  - 해당 분기 월별 주제 (3개월)
  - 이전 분기 마지막 설교 (연속성)

Phase C 입력:
  - 해당 월 목회 주제 + 핵심 성구
  - 해당 월 주일/수요/금요 설교 본문 목록 (맥락 참조)
  - 해당 월 절기
  - 이전 월 마지막 새벽예배 본문
```

---

### 5-3. 배치 생성 엔진

| 파일 | 내용 |
|------|------|
| `src/lib/gemini/batch.ts` | 29회 배치 순차 실행 엔진 |

**핵심 함수:**

```typescript
async function* generateSermonPlan(config: SermonGenerationConfig): AsyncGenerator<BatchProgress>
```

**엔진 내부 흐름:**

```
1. Phase A: 골격 생성
   → generateWithSchema(frameworkPrompt, frameworkSchema)
   → 검증 → 임시 저장
   → yield { phase: 'A', batch: 1, total: 29, progress: 3% }

2. Phase B: 주간예배 (16 배치)
   for worshipType in [SUNDAY_MAIN, SUNDAY_AFTERNOON, WEDNESDAY, FRIDAY]:
     for quarter in [1, 2, 3, 4]:
       → 이전 분기 결과에서 마지막 본문 위치 추출
       → 프롬프트 빌드 (골격 + 설정 + 이전 결과)
       → generateWithSchema(prompt, schema)
       → 성경 장절 검증 (bible-validation.ts)
       → 검증 실패 항목 → 개별 재생성 (최대 2회)
       → DB 저장 (Sermon 레코드 13개)
       → yield { phase: 'B', worshipType, quarter, batch: N, total: 29, progress: N% }

3. Phase C: 새벽예배 (12 배치)
   for month in [1..12]:
     → 해당 월의 주간예배 설교 목록 조회 (Phase B 결과)
     → 프롬프트 빌드 (월별 주제 + 주간예배 맥락)
     → generateWithSchema(prompt, schema)
     → 성경 장절 검증
     → DB 저장 (Sermon 레코드 28~31개)
     → yield { phase: 'C', month, batch: N, total: 29, progress: N% }

4. 완료
   → 573회 전체 카운트 검증
   → SermonPlan 상태 → GENERATED
   → yield { phase: 'DONE', total: 573 }
```

**에러 복구:**

```
각 배치 실행 시:
  try:
    API 호출
  catch 429:
    exponential backoff (1초 → 2초 → 4초), 최대 3회 재시도
  catch 500:
    해당 배치 재시도, 최대 3회
  catch JSON 파싱 에러:
    재호출, 최대 2회
  catch 성경 검증 실패:
    실패 항목만 개별 재생성
  finally:
    성공 항목은 즉시 DB 저장 (부분 저장)
    실패 배치 목록 기록
```

---

### 5-4. SSE API Route

| 파일 | 내용 |
|------|------|
| `src/app/api/sermon/generate/route.ts` | SSE 스트리밍 엔드포인트 |

**필수 설정:**
```typescript
// 동적 라우트 강제 (SSE 스트리밍에 필수)
export const dynamic = 'force-dynamic';

// Vercel 타임아웃 확장 (기본 300초, Pro 최대 800초)
export const maxDuration = 300;
```

**동작:**
```
POST 요청 수신
  → config 파싱 (예배별 설교 방식, 강해설교 설정 등)
  → ReadableStream 생성
  → generateSermonPlan(config) AsyncGenerator 실행
  → 각 yield마다 SSE data 전송
  → 30초 간격 하트비트 (연결 유지)
  → req.signal.abort 시 정리
  → 완료 시 스트림 종료
```

**SSE 응답 헤더:**
```typescript
return new Response(stream, {
  headers: {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',  // Vercel/Nginx 버퍼링 방지
  },
});
```

**SSE 이벤트 형식:**
```
data: {"phase":"B","worshipType":"SUNDAY_MAIN","quarter":2,"batch":6,"total":29,"progress":21,"message":"주일대예배 2분기 생성 중..."}

data: {"phase":"DONE","total":573,"message":"설교일정 생성 완료"}
```

**Vercel 배포 시 주의:**
- Hobby: 최대 300초 (5분)
- Pro: 최대 800초 (~13분)
- 25초 이내에 첫 응답 시작 필수
- Free Tier Gemini (10 RPM) 사용 시 29회 호출에 ~3분 소요 → 300초 이내 완료 가능

---

### 5-5. 설교 설정 UI

| 파일 | 내용 |
|------|------|
| `src/app/sermon/page.tsx` | 설교일정 생성 페이지 |
| `src/components/sermon/SermonPlanGenerator.tsx` | 설정 폼 + 생성 시작 버튼 |
| `src/components/sermon/BatchProgress.tsx` | SSE 수신 + 진행률 바 표시 |
| `src/lib/store/sermon-store.ts` | Zustand (설정 상태, 진행 상태) |

**구현 순서:** store → SermonPlanGenerator → BatchProgress → page.tsx

---

### 5-6. 설교 목록/편집 UI

| 파일 | 내용 |
|------|------|
| `src/app/sermon/[planId]/page.tsx` | 설교 목록 페이지 |
| `src/components/sermon/SermonTypeFilter.tsx` | 예배 유형별 탭 필터 |
| `src/components/sermon/SermonTable.tsx` | 설교 테이블 (날짜, 절기, 본문, 제목, 핵심메시지) |
| `src/components/sermon/SermonEditModal.tsx` | 개별 수정 모달 |
| `src/lib/hooks/useSermon.ts` | TanStack Query 훅 |
| `src/app/api/sermon/route.ts` | GET (목록 조회, 필터), PUT (개별 수정) |
| `src/app/api/sermon/generate-batch/route.ts` | POST (특정 범위 재생성) |

---

### Phase 5 완료 기준

- [ ] 설교 방식 설정 (강해/주제별/교회력) UI 동작
- [ ] "생성 시작" → SSE 진행률 바 표시
- [ ] 29회 API 호출 순차 완료
- [ ] 573회 설교 DB 저장 확인
- [ ] 성경 장절 검증 동작 (존재하지 않는 장절 차단)
- [ ] 예배 유형별 필터 테이블 표시
- [ ] 개별 설교 수정 모달 동작
- [ ] 특정 분기/월 재생성 동작

---

## Phase 6: 캘린더 뷰

### 구현 파일

| 파일 | 내용 |
|------|------|
| `src/app/plan/[planId]/calendar/page.tsx` | 목회계획 캘린더 (절기 + 행사) |
| `src/app/sermon/[planId]/calendar/page.tsx` | 설교일정 캘린더 |
| `src/components/calendar/YearCalendar.tsx` | 연간 뷰 (12개월 한눈에) |
| `src/components/calendar/MonthCalendar.tsx` | 월간 뷰 (FullCalendar) |
| `src/components/calendar/CalendarEvent.tsx` | 이벤트 렌더링 (절기 전례색, 설교 정보) |

**FullCalendar 설정:**
- daygrid 플러그인 (월간 뷰)
- 이벤트 소스: DB에서 설교/행사/절기 조회
- 이벤트 색상: 절기 전례색 매핑 (보라/흰색/빨강/초록/검정/분홍)
- 이벤트 클릭: 팝업으로 상세 정보

---

### Phase 6 완료 기준

- [ ] 연간 뷰에서 12개월 한눈에 확인
- [ ] 월간 뷰에서 일별 설교/행사 표시
- [ ] 절기 전례색 배경 적용
- [ ] 이벤트 클릭 시 상세 팝업

---

## Phase 7: 문서 내보내기

### 7-1. Word 생성기

| 파일 | 내용 |
|------|------|
| `src/lib/export/docx-generator.ts` | Word 문서 생성 함수 |
| `src/app/api/export/docx/route.ts` | POST → .docx 파일 응답 |

**문서 구조:**
```
1. 표지 (교회명, 연도, 비전, 주제 성구)
2. 목차
3. 연간 비전 및 목표 + 성경적 증거구절
4. 전년도 진단 요약 + 개선 과제
5. 교회력 절기 일정표 (표)
6. 분기별/월별 목회 계획 (4분기 + 12개월)
   - 분기 주제 + 월 주제 + 핵심 성구 + 증거구절
   - 목회 방향
   - 행사/프로그램 표
7. 부서별 계획 (SMART 목표 + KPI + 증거구절)
8. 예산표 (부서별 항목/단가/우선순위)
9. 인력 배치표
10. 설교 일정표 (예배별 표)
```

---

### 7-2. Excel 생성기

| 파일 | 내용 |
|------|------|
| `src/lib/export/xlsx-generator.ts` | Excel 워크북 생성 함수 |
| `src/app/api/export/xlsx/route.ts` | POST → .xlsx 파일 응답 |

**시트 구성:**
```
Sheet 1: 주일대예배 (52행) — 날짜|주차|절기|본문(개역개정)|제목|핵심메시지|시리즈|비고
Sheet 2: 오후예배 (52행)
Sheet 3: 수요예배 (52행)
Sheet 4: 금요예배 (52행)
Sheet 5: 새벽예배 (365행, 월별 구분선+색상)
Sheet 6: 행사 일정표
Sheet 7: 절기 일정표
Sheet 8: 부서별 KPI (SMART 목표, 지표, 기준선, 목표값)  ← 신규
Sheet 9: 예산표 (부서별 항목, 단가, 우선순위)            ← 신규
```

**스타일:**
- 절기 행: 전례색 배경
- 헤더: 굵은 글씨, 고정
- 월 구분선 (새벽예배 시트)

---

### 7-3. PDF 생성기

| 파일 | 내용 |
|------|------|
| `src/lib/export/pdf-generator.ts` | PDF 생성 함수 (pdfmake) |
| `src/app/api/export/pdf/route.ts` | POST → .pdf 파일 응답 |
| `public/fonts/NotoSansKR-Regular.ttf` | 한글 폰트 파일 |
| `public/fonts/NotoSansKR-Bold.ttf` | 한글 폰트 (굵은) |

**pdfmake 사용 이유 (@react-pdf/renderer 대체):**
- `@react-pdf/renderer`는 Next.js 15+ 서버사이드에서 "Minified React error #31" 발생 (미해결)
- pdfmake는 서버사이드/클라이언트 모두 안정적으로 동작
- 선언적 문서 정의 방식으로 테이블, 스타일 지원 우수
- 한글 폰트 `.ttf` 파일 등록 가능

**주의:** 폰트 파일 사전 다운로드 필요 (Google Fonts에서)

---

### 7-4. 내보내기 UI

| 파일 | 내용 |
|------|------|
| `src/components/export/ExportPanel.tsx` | 3개 버튼 (Word/Excel/PDF), 다운로드 처리 |
| `src/lib/hooks/useExport.ts` | 다운로드 훅 (API 호출 → file-saver로 저장) |

---

### Phase 7 완료 기준

- [ ] Word 다운로드 → MS Word에서 정상 열기 + 한글 표시
- [ ] Excel 다운로드 → 7개 시트 + 절기색상 + 573행 데이터
- [ ] PDF 다운로드 → 한글 폰트 정상 + 인쇄 레이아웃

---

## Phase 8: Google Calendar 연동

### 8-1. NextAuth + Google OAuth

| 파일 | 내용 |
|------|------|
| `src/app/api/auth/[...nextauth]/route.ts` | NextAuth v5 설정 (Google Provider) |
| `src/lib/google/auth.ts` | Google OAuth 설정, 리프레시 토큰 자동 갱신 |

**Google Cloud Console 사전 설정 필요:**
- OAuth 2.0 클라이언트 ID 생성
- Calendar API 사용 설정
- 리다이렉트 URI: `http://localhost:3000/api/auth/callback/google`
- 스코프: `calendar.events.owned` (최소 권한 원칙)

**NextAuth v5 Google Provider 설정:**
```typescript
Google({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  authorization: {
    params: {
      scope: "openid email profile https://www.googleapis.com/auth/calendar.events.owned",
      access_type: "offline",   // 리프레시 토큰 발급 필수
      prompt: "consent",        // 매번 동의 → 리프레시 토큰 보장
    },
  },
}),
```

**리프레시 토큰 자동 갱신:**
- jwt 콜백에서 `expires_at` 확인 → 만료 시 Google OAuth 토큰 엔드포인트로 갱신
- 갱신 실패 시 `token.error = "RefreshTokenError"` → 클라이언트에서 재로그인 유도

**Next.js 16 주의:**
- `middleware.ts` → `proxy.ts` 이름 변경됨
- next-auth v5 베타의 proxy.ts 호환성 확인 필요

---

### 8-2. Calendar API 래퍼

| 파일 | 내용 |
|------|------|
| `src/lib/google/calendar.ts` | `syncToCalendar(planId, options)` 함수 |

**동기화 대상 이벤트 변환:**
```
절기 → 종일 이벤트 (summary: "대림절 1주", color: 보라)
행사 → 시간 이벤트 (summary: "신년수련회", description: 상세)
설교 → 시간 이벤트 (summary: "주일대예배: 복음의 능력", description: 본문+핵심메시지)
```

---

### 8-3. 동기화 UI + API

| 파일 | 내용 |
|------|------|
| `src/components/calendar/GoogleCalendarSync.tsx` | 동기화 설정 UI (대상 선택 체크박스, 캘린더 선택) |
| `src/app/api/calendar/sync/route.ts` | POST → Google Calendar에 이벤트 생성 |

---

### Phase 8 완료 기준

- [ ] Google 로그인 → 토큰 획득
- [ ] 동기화 대상 선택 UI
- [ ] "동기화 시작" → Google Calendar에 이벤트 생성 확인

---

## Phase 9: 마무리

### 9-1. 에러 처리

| 작업 | 내용 |
|------|------|
| 전역 에러 바운더리 | `src/app/error.tsx` |
| API 에러 응답 통일 | `{ error: string, code: string }` 형식 |
| 토스트 알림 | sonner로 성공/실패 알림 표시 |

### 9-2. 로딩 상태

| 작업 | 내용 |
|------|------|
| Suspense + loading.tsx | 각 라우트별 로딩 UI |
| Skeleton UI | 테이블, 카드 로딩 스켈레톤 |

### 9-3. 반응형

| 작업 | 내용 |
|------|------|
| 모바일 사이드바 | 햄버거 메뉴로 전환 |
| 테이블 → 카드 | 모바일에서 설교 목록 카드 뷰 |
| 캘린더 뷰 | 모바일에서 월간 뷰 기본 |

### 9-4. 배포 준비

| 작업 | 내용 |
|------|------|
| 환경변수 정리 | `.env.example` 최종 확인 |
| DB 전환 | SQLite → **Turso** (libSQL, SQLite 호환, 연결 URL만 변경) |
| Prisma 어댑터 | `@prisma/adapter-libsql` 활성화, `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` 설정 |
| `next.config.ts` | 최적화 설정, `serverExternalPackages: ['pdfmake']` 추가 |
| Vercel 설정 | Fluid Compute 활성화, maxDuration 확인 |

---

### Phase 9 완료 기준

- [ ] 에러 발생 시 사용자 친화적 메시지 표시
- [ ] 모바일에서 전체 기능 사용 가능
- [ ] `npm run build` 경고/에러 없음

---

## 파일 생성 순서 (전체 요약)

```
Phase 1 (14개 파일):
  .env.local, .env.example
  prisma/schema.prisma
  src/lib/db/prisma.ts
  src/types/profile.ts, plan.ts, sermon.ts, liturgical.ts, calendar.ts
  src/app/layout.tsx, globals.css
  src/components/layout/Header.tsx, Sidebar.tsx, Footer.tsx

Phase 2 (6개 파일):
  src/lib/utils/constants.ts
  src/app/api/profile/route.ts
  src/components/profile/ChurchProfileForm.tsx, DenominationSelect.tsx
  src/lib/hooks/useProfile.ts
  src/app/profile/page.tsx, src/app/page.tsx

Phase 3 (4개 파일):
  src/lib/liturgical/calendar.ts, seasons.ts, denominations.ts
  테스트 파일

Phase 4 (26개 파일): ★ 확장
  src/lib/gemini/client.ts (파일 분석 함수 포함)
  src/lib/gemini/prompts/plan.ts (7종 프롬프트)
  src/lib/gemini/schemas/plan-schema.ts
  src/app/api/plan/route.ts, generate/route.ts, upload/route.ts, diagnose/route.ts
  src/lib/hooks/usePlan.ts
  src/lib/store/plan-store.ts (7단계 상태)
  src/components/plan/PlanWizard.tsx, VisionForm.tsx, DiagnosisForm.tsx,
    LiturgicalCalendar.tsx, QuarterlyThemeEditor.tsx, DepartmentKPI.tsx,
    EventScheduler.tsx, BudgetStaffPlan.tsx,
    FileUploader.tsx, BibleVerseMapper.tsx, LiturgicalBadge.tsx
  src/components/plan/PlanOverview.tsx, QuarterlyDetail.tsx, MonthlyDetail.tsx,
    DepartmentPlanView.tsx, EventList.tsx, BudgetView.tsx
  src/app/plan/page.tsx, [planId]/page.tsx

Phase 5 (15개 파일):
  src/lib/data/bible-books.ts
  src/lib/utils/bible-validation.ts
  src/lib/gemini/prompts/sermon.ts
  src/lib/gemini/schemas/sermon-schema.ts
  src/lib/gemini/batch.ts
  src/app/api/sermon/route.ts, generate/route.ts, generate-batch/route.ts
  src/lib/store/sermon-store.ts
  src/lib/hooks/useSermon.ts
  src/components/sermon/SermonPlanGenerator.tsx, BatchProgress.tsx,
    SermonTypeFilter.tsx, SermonTable.tsx, SermonEditModal.tsx
  src/app/sermon/page.tsx, [planId]/page.tsx

Phase 6 (6개 파일):
  src/components/calendar/YearCalendar.tsx, MonthCalendar.tsx, CalendarEvent.tsx
  src/app/plan/[planId]/calendar/page.tsx
  src/app/sermon/[planId]/calendar/page.tsx

Phase 7 (9개 파일):
  src/lib/export/docx-generator.ts, xlsx-generator.ts, pdf-generator.ts (pdfmake)
  src/app/api/export/docx/route.ts, xlsx/route.ts, pdf/route.ts
  src/components/export/ExportPanel.tsx
  src/lib/hooks/useExport.ts
  public/fonts/NotoSansKR-*.ttf

Phase 8 (5개 파일):
  src/app/api/auth/[...nextauth]/route.ts
  src/lib/google/auth.ts (리프레시 토큰 자동 갱신), calendar.ts
  src/components/calendar/GoogleCalendarSync.tsx
  src/app/api/calendar/sync/route.ts

Phase 9 (3개 파일):
  src/app/error.tsx, loading.tsx
  반응형 스타일 수정

총 약 90개 파일
```

---

## 변경 이력 요약

### 기존 지침 반영 (연간목회계획서지침 + 연간말씀계획서지침)

| 항목 | 변경 전 | 변경 후 |
|------|---------|---------|
| 위자드 | 4단계 | **7단계** (비전/진단/교회력/주제/KPI/행사/예산) |
| 주제 계층 | 월별만 | **연간→분기(4)→월별(12)** 3단계 |
| 성경 구절 | 월별 핵심 성구만 | **모든 항목에 증거구절 + 신학적 연결** |
| 전년도 진단 | 없음 | **파일 업로드→AI 분석→개선 과제** |
| KPI | 없음 | **부서별 SMART 목표 + KPI** |
| 예산/인력 | 없음 | **예산표 + 인력 배치** |
| 파일 업로드 | 없음 | **PDF/DOCX/XLSX/CSV/이미지→Gemini 분석** |
| 성경 번역본 | 미지정 | **개역개정 고정** |
| 본문 규칙 | 미정의 | **의미 단락 분할 + 중복 금지** |

### 기술 검증 반영

| 항목 | 변경 전 | 변경 후 | 사유 |
|------|---------|---------|------|
| Gemini SDK | `@google/generative-ai` | `@google/genai` | 레거시 지원 종료 (2025.11) |
| Gemini 모델 | `gemini-2.0-flash` | `gemini-2.5-flash` | 2.0 deprecated (2026.06 종료) |
| DB (프로덕션) | SQLite | **Turso** (libSQL) | Vercel ephemeral filesystem |
| PDF | `@react-pdf/renderer` | **pdfmake** | Next.js 서버사이드 호환 에러 |
| Tailwind 설정 | `tailwind.config.ts` | CSS `@theme` | v4 CSS-first 설정 |
| Prisma | v6 | **v7** | 번들 90% 감소, 3배 빠름 |
| SSE 설정 | 기본 | `dynamic`, `maxDuration`, 하트비트 추가 | Vercel 스트리밍 요구사항 |
| Google OAuth 스코프 | `calendar.events` | `calendar.events.owned` | 최소 권한 원칙 |
