# PRD: 연간 목회계획 + 설교일정 에이전트 웹앱

## 1. 개요

### 1.1 제품 요약
목회자가 연간 목회계획을 수립하고, 교회력에 맞는 573회 설교 일정표를 AI(Gemini)로 자동 생성하는 웹 애플리케이션.

### 1.2 범위
| 포함 | 제외 |
|------|------|
| 연간 목회계획 수립 | 설교 내용 생성 (별도 봇) |
| 573회 설교 일정표 생성 | QT 자료 생성 |
| 교회력 절기 자동 매핑 | |
| 캘린더 뷰 | |
| Word / Excel / PDF 내보내기 | |
| Google Calendar 연동 | |

### 1.3 사용자
- 담임목사, 부목사, 전도사 등 설교 사역자
- 교육전도사, 행정 담당자 (일정 관리)

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프레임워크 | Next.js 16.2 (App Router, TypeScript, React 19) | Turbopack 기본, React Compiler 내장 |
| AI | Google Gemini 2.5 Flash API | `@google/genai` (신규 SDK) |
| DB | SQLite (로컬) + Turso (프로덕션) + Prisma 7 ORM | Turso = libSQL, SQLite 완전 호환 |
| UI | Tailwind CSS v4 + shadcn/ui + Radix UI | CSS 기반 설정 (`@theme`, config 파일 불필요) |
| 상태관리 | Zustand (UI) + TanStack Query (서버) | |
| 캘린더 | FullCalendar v6.1 | 연간/월간 뷰, React 19 공식 지원 |
| Word | `docx` v9.x | 순수 JS, 서버사이드 생성 |
| Excel | `exceljs` v4.x | 스타일링 지원 |
| PDF | `pdfmake` | 서버사이드 안정적, 한글 폰트 지원 |
| Google | `googleapis` + `next-auth` v5 (beta) | OAuth + Calendar API, proxy.ts 호환 확인 필요 |
| 검증 | `zod` | 스키마 검증 |
| 날짜 | `date-fns` | |

---

## 3. 설교 일정 구조

### 3.1 예배별 설교 횟수

| 예배 유형 | 주기 | 연간 횟수 |
|-----------|------|-----------|
| 주일대예배 | 매주 일요일 | 52회 |
| 오후예배 | 매주 일요일 | 52회 |
| 수요예배 | 매주 수요일 | 52회 |
| 금요예배 | 매주 금요일 | 52회 |
| 새벽예배 | 매일 | 365회 |
| **합계** | | **573회** |

### 3.2 설교 일정 데이터 구조

각 설교 일정은 다음 정보를 포함:
- 날짜 (YYYY-MM-DD)
- 예배 유형
- 설교 제목
- 성경 본문 (장절)
- 핵심 메시지 (1~2문장)
- 해당 교회력 절기
- 연동된 월간 목회 주제
- 설교 시리즈명 (강해설교 시)

### 3.3 설교 방식

- **강해설교**: 특정 성경책을 정해 매주 본문을 순서대로 따라감
- **주제별 설교**: 월별 목회 주제에 맞춰 관련 본문 배정
- **절기 설교**: 교회력 절기에 맞는 본문 자동 배정
- **새벽예배**: 목회계획 연동 (월별 목회 주제에 맞춰 관련 본문을 매일 배정)

---

## 4. 교회력 (Church Calendar)

### 4.1 지원 절기

| 절기 | 계산 방식 | 전례색 |
|------|-----------|--------|
| 대림절 (Advent) | 12/25 포함 주일에서 4주 전 주일 | 보라 |
| 성탄절 (Christmas) | 12월 25일 (고정) | 흰색 |
| 주현절 (Epiphany) | 1월 6일 (고정) | 흰색 |
| 사순절 (Lent) | 부활절 - 46일 | 보라 |
| 고난주간 (Holy Week) | 부활절 - 7일 ~ 부활절 | 보라/검정 |
| 부활절 (Easter) | Computus 알고리즘 | 흰색 |
| 승천일 (Ascension) | 부활절 + 39일 | 흰색 |
| 성령강림절 (Pentecost) | 부활절 + 49일 | 빨강 |
| 추수감사절 | 11월 셋째 주일 (한국 관행) | - |
| 종교개혁주일 | 10월 31일에 가장 가까운 주일 | 빨강 |
| 연중시기 (Ordinary Time) | 위 절기 외 기간 | 초록 |

### 4.2 부활절 계산

Anonymous Gregorian algorithm (Computus)으로 매년 부활절 날짜를 자동 계산하며, 나머지 이동축일은 부활절을 기준으로 산출.

### 4.3 지원 교단 (6대 교단 이상)

| 교단 | 교회력 준수도 | 비고 |
|------|-------------|------|
| 장로교 (통합) | 적극 준수 | 전례색 사용 |
| 장로교 (합동) | 부분 준수 | 대림절, 부활절 중심 |
| 장로교 (고신) | 부분 준수 | |
| 감리교 | 적극 준수 | 전례색 사용 |
| 침례교 | 최소 준수 | 부활절 중심 |
| 순복음 | 최소 준수 | 성령강림절 강조 |
| 성결교 | 부분 준수 | |
| 루터교 | 완전 준수 | 전체 교회력 + 전례색 |

---

## 5. 성경 본문 기준

- **번역본: 개역개정 고정**
- 본문 표기: `책 장:절` (예: 창 1:1-31, 마 28:19-20)
- 본문 분할: **의미 단락** 단위 (장/절 기계적 분할 금지)
- 본문 중복 금지: 동일 예배 유형 내 같은 본문 재사용 불가
- 66권 장/절 정적 데이터로 존재 여부 후처리 검증

---

## 6. 기능 상세

### 6.1 교회 프로필

**입력 항목:**
- 교회명
- 교단 선택 (드롭다운, 8개 이상)
- 담임목사 이름
- 교회 규모 (소/중/대/메가)
- 교인 수 (선택)
- 예배 시간 설정 (예배 유형별 요일/시간)
- 부서 목록 (동적 추가/삭제: 예배부, 교육부, 선교부, 새가족부, 봉사부, 찬양팀, 청년부, 재정부 등)

### 6.2 연간 목회계획 생성 (7단계 위자드)

> 기존 플립프롬프팅 7단계를 웹 위자드로 재구성. 각 단계에서 **파일 업로드** + **폼 입력** 병행.

**위자드 7단계:**

| 단계 | 내용 | 입력 방식 | AI 역할 |
|------|------|-----------|---------|
| Step 1 | **비전/사명/핵심가치** | 폼 입력 + 파일 업로드 (비전선언문, 중장기 계획) | 파일 분석, 비전 AI 추천 |
| Step 2 | **전년도 성과/진단** | 파일 업로드 (보고서, 출석/헌금 통계, 평가서) | 성과 분석, 개선 과제 도출 |
| Step 3 | **교회력 절기 확인** | 자동 계산 (사용자 검토) | Computus 알고리즘 |
| Step 4 | **분기별/월별 주제 설정** | AI 초안 → 사용자 수정 | 비전+진단+절기 기반 생성 |
| Step 5 | **부서별 목표/KPI (SMART)** + 성경 증거구절 | 폼 + 파일 업로드 (조직도, 역할) | SMART 목표 생성, 구절 매핑 |
| Step 6 | **프로그램/캘린더/행사** | AI 초안 + 드래그앤드롭 편집 | 행사 추천, 일정 배치 |
| Step 7 | **예산/자원/인력** | 폼 + 파일 업로드 (예산안, 봉사자 리스트) | 예산표 분석, 인력 배치 제안 |

**파일 업로드 지원 형식:** PDF, DOCX, XLSX, CSV, PNG, JPG
**파일 분석:** Gemini API로 업로드 문서 내용 분석 → 계획에 자동 반영

**주제 계층 구조 (3단계):**
```
연간 주제: "함께 세워가는 하나님의 나라"
  ├── 1분기 주제: "예배 회복과 영적 갱신"
  │   ├── 1월: 새해 비전과 헌신
  │   ├── 2월: 기도의 능력
  │   └── 3월: 사순절과 회개
  ├── 2분기 주제: "복음의 능력과 부활의 삶"
  │   ├── 4월: 부활의 기쁨
  │   ├── 5월: 가정과 공동체
  │   └── 6월: 성령의 열매
  ├── 3분기 주제: "세상을 향한 선교와 섬김"
  │   ├── 7월: 선교와 전도
  │   ├── 8월: 다음세대 양육
  │   └── 9월: 봉사와 섬김
  └── 4분기 주제: "추수와 감사, 대림의 소망"
      ├── 10월: 추수와 감사
      ├── 11월: 청지기 사명
      └── 12월: 대림절과 성탄
```

**성경적 증거구절 매핑 규칙:**
- 모든 주요 목표/전략/프로그램 항목에 **최소 1구절** 매핑 (권장 1~3구절)
- 표기: `요 4:23-24(개역개정)` + **1~2문장 신학적 연결 설명**
- 구절 선택 원칙: 문맥 충실, 주제 적합, 교단 신학에 반하지 않음
- 예시 매핑:
  - 예배: 요 4:23-24 / 시 96:9
  - 제자화/양육: 마 28:19-20 / 딤후 2:2
  - 공동체/나눔: 행 2:42-47 / 히 10:24-25
  - 다음세대: 딤전 4:12 / 잠 22:6
  - 선교/전도: 행 1:8 / 롬 10:14-15
  - 섬김/긍휼: 미 6:8 / 마 25:40
  - 청지기/재정: 고후 9:6-8 / 잠 3:9

**KPI/SMART 목표 설계:**
- 모든 부서 목표는 SMART 기준 충족 (구체, 측정, 달성, 관련, 기한)
- 예시: "새가족 정착률 65%→80% (12월까지)", "청년부 소그룹 12→18개 확대"
- KPI 정의: 지표명, 기준선, 목표값, 측정주기

**예산/인력 계획:**
- 부서별 예산표 (항목, 단가, 근거, 우선순위 A/B/C)
- 인력 배치표 (담당자, 역할, 권한)
- 봉사자 충원/훈련 계획

**출력 데이터:**
- 연간 비전, 주제 성구, 연간 목표 (3~5개)
- 4분기 분기별 주제 + 12개월 월별 계획
- 모든 항목에 성경 증거구절 + 신학적 연결
- 부서별 SMART 목표 + KPI
- 예산표, 인력 배치표
- 특별 행사 일정
- 전년도 진단 기반 개선 과제

### 6.3 설교일정 생성

**설정 항목:**
- 연동할 목회계획 선택
- 예배별 설교 방식 설정:
  - 주일대예배: 강해설교(성경 선택) / 주제별 / 교회력 기반
  - 오후예배: 별도 시리즈 가능
  - 수요/금요: 별도 시리즈 가능
  - 새벽예배: 월별 주제 자동 연동
- 성경 본문: 개역개정 기준, 의미 단락 단위 분할

**생성 과정:**
- "생성 시작" 클릭 → 배치별 순차 생성 (진행률 바 표시)
- 29회 Gemini API 호출 (Phase A: 골격 1회, Phase B: 예배별 분기 16회, Phase C: 새벽 월별 12회)

**편집:**
- 예배 유형별 탭 필터
- 테이블 뷰: 날짜 | 절기 | 본문(개역개정) | 제목 | 핵심메시지
- 개별 설교 클릭 시 수정 모달
- 특정 월/분기만 AI 재생성 가능

### 6.4 캘린더 뷰

- **연간 뷰**: 12개월 한눈에, 절기별 전례색 배경
- **월간 뷰**: 일별 상세, 각 날짜에 해당 예배/설교 정보 표시
- 클릭 시 해당 날짜 설교/행사 정보 팝업
- FullCalendar 라이브러리 활용

### 6.5 문서 내보내기

#### Word (.docx)
```
연간 목회계획서.docx
├── 표지 (교회명, 연도, 비전, 주제 성구)
├── 목차
├── 1. 연간 비전 및 목표
├── 2. 교회력 절기 일정표
├── 3. 월별 목회 계획 (12페이지)
│   ├── 월 주제 + 핵심 성구
│   ├── 목회 방향
│   └── 행사/프로그램 표
├── 4. 부서별 계획
├── 5. 설교 일정표 (예배별)
└── 부록: 교회력 달력
```

#### Excel (.xlsx)
```
설교일정표.xlsx
├── Sheet 1: 주일대예배 (52주)
├── Sheet 2: 오후예배 (52주)
├── Sheet 3: 수요예배 (52주)
├── Sheet 4: 금요예배 (52주)
├── Sheet 5: 새벽예배 (365일, 월별 구분선)
├── Sheet 6: 행사 일정표
└── Sheet 7: 절기 일정표

각 시트 컬럼: 날짜 | 절기 | 본문 | 제목 | 핵심메시지 | 비고
```

#### PDF
- 인쇄용 레이아웃
- Noto Sans KR 한글 폰트 내장
- 월별 캘린더 형태 포함

### 6.6 Google Calendar 연동

- Google OAuth 인증 (NextAuth)
- 동기화 대상 선택 가능:
  - 교회력 절기 이벤트
  - 교회 행사 일정
  - 설교 정보 (제목, 본문을 이벤트 설명에 포함)
- 절기별 색상 매핑

---

## 7. Gemini API 전략

### 7.1 모델

**Gemini 2.5 Flash** (비용 효율 + 속도 + Structured Output 안정적 지원)
- 출력(non-thinking): $0.60 / 1M tokens
- 출력(thinking): $3.50 / 1M tokens
- 최대 출력 토큰: 8,192
- ~~gemini-2.0-flash: 2026.06.01 지원 종료 예정, 사용 금지~~

### 7.2 배치 전략 (573회 설교 생성)

| Phase | 내용 | 호출 수 | 입력 토큰 | 출력 토큰 |
|-------|------|---------|-----------|-----------|
| A | 연간 52주 골격 프레임워크 | 1회 | ~2,000 | ~4,000 |
| B | 주일대/오후/수요/금요 (분기별 13회) | 16회 | ~24,000 | ~32,000 |
| C | 새벽예배 (월별 28~31회) | 12회 | ~24,000 | ~36,000 |
| **합계** | | **29회** | **~50,000** | **~72,000** |

**총 예상 비용: ~$0.05~0.10** (Gemini 2.5 Flash 기준)

**Rate Limit 주의:**
- Free Tier: 10 RPM → 29회 호출 시 ~3분 소요 (배치 간 딜레이 필요)
- Paid Tier 1: 150+ RPM → 제한 없음
- 각 배치 출력은 최대 8,192 토큰 이내 유지 필수

### 7.3 Structured Output

Gemini API의 `responseSchema` 파라미터로 JSON 구조를 강제하여 파싱 정확도 확보.

### 7.4 성경 본문 검증

- 66권 성경의 장/절 수를 정적 데이터로 내장
- Gemini 응답 수신 후 본문 장절 범위를 자동 검증
- 존재하지 않는 장절 반환 시 해당 항목만 재생성

### 7.5 에러 처리

- 429 (Rate Limit): exponential backoff (1초 → 2초 → 4초, 최대 3회)
- 500: 해당 배치만 재시도
- 부분 실패: 성공 배치는 DB 저장, 실패 배치만 재생성
- JSON 검증 실패: 재호출 (최대 2회)

### 7.6 실시간 진행률

Server-Sent Events (SSE)로 배치별 진행률을 클라이언트에 실시간 전송.

---

## 8. 데이터베이스 스키마

### 8.1 핵심 테이블

```
ChurchProfile
├── id, churchName, denomination, pastorName
├── churchSize, memberCount
├── departments (JSON)
├── worshipServices (JSON)
└── → AnnualPlan[]

AnnualPlan
├── id, profileId (FK), year
├── vision, themeVerse, themeVerseRef
├── goals (JSON)                        # 연간 목표 3~5개
├── quarterlyThemes (JSON)              # 신규: 분기별 주제 (4개)
├── monthlyPlans (JSON)                 # 월별 계획 (12개)
├── departmentPlans (JSON)              # 부서별 SMART 목표 + KPI
├── specialEvents (JSON)
├── liturgicalEvents (JSON)
├── bibleVerseMapping (JSON)            # 신규: 항목별 성경 증거구절 매핑
├── previousYearDiagnosis (JSON)        # 신규: 전년도 진단 데이터
├── budgetPlan (JSON)                   # 신규: 예산 계획
├── staffPlan (JSON)                    # 신규: 인력 배치 계획
├── uploadedFiles (JSON)                # 신규: 업로드 파일 메타데이터
├── status
└── → SermonPlan[]

SermonPlan
├── id, annualPlanId (FK), year, status
└── → Sermon[]

Sermon
├── id, sermonPlanId (FK)
├── date, worshipType
├── title, bibleReference               # 개역개정 기준
├── bibleBook, bibleChapter, bibleVerseStart, bibleVerseEnd
├── keyMessage, liturgicalSeason
├── quarterlyTheme                      # 신규: 분기별 주제 연동
├── monthlyTheme, seriesName
├── isEdited, orderIndex
```

### 8.2 저장 방식

- **로컬 개발**: SQLite (파일 기반, 서버 불필요)
- **프로덕션**: Turso (libSQL 기반, SQLite 완전 호환)
  - Vercel 서버리스에서 SQLite 파일 직접 사용 불가 (ephemeral filesystem)
  - Turso는 연결 URL만 변경하면 마이그레이션 완료
  - `@prisma/adapter-libsql` 어댑터 사용
- Prisma 7 ORM (TypeScript 재작성, 번들 90% 감소, 쿼리 3배 빠름)

---

## 9. 페이지 구성 및 UI 흐름

### 9.1 사용자 여정

```
[시작] → [교회 프로필 입력] → [연간 목회계획 생성] → [검토/수정]
                                                         ↓
[내보내기/캘린더 연동] ← [검토/수정] ← [설교일정 생성]
```

### 9.2 페이지 목록

| 경로 | 페이지 | 설명 |
|------|--------|------|
| `/` | 대시보드 | 교회 프로필 요약, 계획 목록, 빠른 액션 |
| `/profile` | 교회 프로필 | 교회 정보 입력/수정 |
| `/plan` | 목회계획 생성 | 7단계 위자드 (파일 업로드 포함) |
| `/plan/[planId]` | 계획 상세 | 탭: 개요/분기별/월별/부서별/행사/예산/캘린더 |
| `/plan/[planId]/calendar` | 캘린더 뷰 | 연간/월간 캘린더 |
| `/sermon` | 설교일정 생성 | 예배별 설정 + 생성 시작 |
| `/sermon/[planId]` | 설교 목록 | 예배별 필터, 테이블, 편집 |
| `/sermon/[planId]/calendar` | 설교 캘린더 | 설교 일정 캘린더 뷰 |

---

## 10. API 엔드포인트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET/POST/PUT | `/api/profile` | 교회 프로필 CRUD |
| GET/POST/PUT/DELETE | `/api/plan` | 목회계획 CRUD |
| POST | `/api/plan/generate` | AI 목회계획 생성 (비전/주제/행사/예산 등 단계별) |
| POST | `/api/plan/upload` | **신규: 파일 업로드 + AI 분석** (PDF/DOCX/XLSX/CSV/이미지) |
| POST | `/api/plan/diagnose` | **신규: 전년도 진단 분석** (업로드 파일 기반) |
| GET/POST/PUT | `/api/sermon` | 설교일정 CRUD |
| POST | `/api/sermon/generate` | AI 설교일정 생성 (SSE 스트리밍) |
| POST | `/api/sermon/generate-batch` | 특정 배치 단위 재생성 |
| POST | `/api/export/docx` | Word 문서 생성/다운로드 |
| POST | `/api/export/xlsx` | Excel 문서 생성/다운로드 |
| POST | `/api/export/pdf` | PDF 문서 생성/다운로드 |
| GET | `/api/calendar/auth` | Google OAuth |
| POST | `/api/calendar/sync` | Google Calendar 동기화 |

---

## 11. 디렉토리 상세 구조

```
목회계획봇/
├── .env.local
├── .env.example
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── package.json
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
│   ├── fonts/
│   │   └── NotoSansKR-*.ttf          # PDF용 한글 폰트
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # 대시보드
│   │   ├── globals.css
│   │   │
│   │   ├── profile/
│   │   │   └── page.tsx
│   │   │
│   │   ├── plan/
│   │   │   ├── page.tsx                # 위자드
│   │   │   └── [planId]/
│   │   │       ├── page.tsx            # 상세/편집
│   │   │       └── calendar/
│   │   │           └── page.tsx
│   │   │
│   │   ├── sermon/
│   │   │   ├── page.tsx                # 생성
│   │   │   └── [planId]/
│   │   │       ├── page.tsx            # 목록/편집
│   │   │       └── calendar/
│   │   │           └── page.tsx
│   │   │
│   │   └── api/
│   │       ├── profile/route.ts
│   │       ├── plan/
│   │       │   ├── route.ts
│   │       │   ├── generate/route.ts
│   │       │   ├── upload/route.ts        # 신규: 파일 업로드 + AI 분석
│   │       │   └── diagnose/route.ts      # 신규: 전년도 진단
│   │       ├── sermon/
│   │       │   ├── route.ts
│   │       │   ├── generate/route.ts
│   │       │   └── generate-batch/route.ts
│   │       ├── export/
│   │       │   ├── docx/route.ts
│   │       │   ├── xlsx/route.ts
│   │       │   └── pdf/route.ts
│   │       └── calendar/
│   │           ├── auth/route.ts
│   │           └── sync/route.ts
│   │
│   ├── components/
│   │   ├── ui/                         # shadcn/ui 컴포넌트
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Progress.tsx
│   │   │   └── Toast.tsx
│   │   │
│   │   ├── profile/
│   │   │   ├── ChurchProfileForm.tsx
│   │   │   └── DenominationSelect.tsx
│   │   │
│   │   ├── plan/
│   │   │   ├── PlanWizard.tsx              # 7단계 위자드 컨테이너
│   │   │   ├── VisionForm.tsx              # Step 1: 비전/사명
│   │   │   ├── DiagnosisForm.tsx           # Step 2: 전년도 진단 (신규)
│   │   │   ├── LiturgicalCalendar.tsx      # Step 3: 교회력
│   │   │   ├── QuarterlyThemeEditor.tsx    # Step 4: 분기/월별 주제 (신규)
│   │   │   ├── DepartmentKPI.tsx           # Step 5: 부서 KPI + 증거구절 (신규)
│   │   │   ├── EventScheduler.tsx          # Step 6: 프로그램/행사
│   │   │   ├── BudgetStaffPlan.tsx         # Step 7: 예산/인력 (신규)
│   │   │   ├── FileUploader.tsx            # 공용 파일 업로드 (신규)
│   │   │   ├── BibleVerseMapper.tsx        # 증거구절 매핑 UI (신규)
│   │   │   └── LiturgicalBadge.tsx
│   │   │
│   │   ├── sermon/
│   │   │   ├── SermonPlanGenerator.tsx
│   │   │   ├── SermonTable.tsx
│   │   │   ├── SermonEditModal.tsx
│   │   │   ├── SermonTypeFilter.tsx
│   │   │   └── BatchProgress.tsx
│   │   │
│   │   ├── calendar/
│   │   │   ├── YearCalendar.tsx
│   │   │   ├── MonthCalendar.tsx
│   │   │   ├── CalendarEvent.tsx
│   │   │   └── GoogleCalendarSync.tsx
│   │   │
│   │   ├── export/
│   │   │   └── ExportPanel.tsx
│   │   │
│   │   └── layout/
│   │       ├── Header.tsx
│   │       ├── Sidebar.tsx
│   │       └── Footer.tsx
│   │
│   ├── lib/
│   │   ├── gemini/
│   │   │   ├── client.ts               # Gemini API 초기화
│   │   │   ├── batch.ts                # 배치 처리 엔진
│   │   │   ├── prompts/
│   │   │   │   ├── plan.ts             # 목회계획 프롬프트
│   │   │   │   └── sermon.ts           # 설교일정 프롬프트
│   │   │   └── schemas/
│   │   │       ├── plan-schema.ts      # JSON Schema
│   │   │       └── sermon-schema.ts
│   │   │
│   │   ├── liturgical/
│   │   │   ├── calendar.ts             # 교회력 계산 엔진
│   │   │   ├── seasons.ts              # 절기 정의/상수
│   │   │   └── denominations.ts        # 교단별 설정
│   │   │
│   │   ├── export/
│   │   │   ├── docx-generator.ts
│   │   │   ├── xlsx-generator.ts
│   │   │   └── pdf-generator.ts
│   │   │
│   │   ├── google/
│   │   │   ├── calendar.ts
│   │   │   └── auth.ts
│   │   │
│   │   ├── db/
│   │   │   └── prisma.ts              # Prisma 싱글톤
│   │   │
│   │   ├── store/
│   │   │   ├── profile-store.ts
│   │   │   ├── plan-store.ts
│   │   │   ├── sermon-store.ts
│   │   │   └── ui-store.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useProfile.ts
│   │   │   ├── usePlan.ts
│   │   │   ├── useSermon.ts
│   │   │   └── useExport.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── date.ts
│   │   │   ├── bible-validation.ts     # 성경 장절 검증
│   │   │   ├── validation.ts           # Zod 스키마
│   │   │   └── constants.ts            # 교단 목록, 예배 유형 등
│   │   │
│   │   └── data/
│   │       └── bible-books.ts          # 66권 장/절 정보
│   │
│   └── types/
│       ├── profile.ts
│       ├── plan.ts
│       ├── sermon.ts
│       ├── liturgical.ts
│       └── calendar.ts
│
└── data/
    └── denominations/                  # 교단별 정적 데이터
        ├── presbyterian-tonghap.json
        ├── presbyterian-hapdong.json
        ├── presbyterian-kosin.json
        ├── methodist.json
        ├── baptist.json
        ├── full-gospel.json
        ├── holiness.json
        └── lutheran.json
```

---

## 12. npm 패키지 목록

### dependencies
```
next, react, react-dom
@google/genai                              # 신규 SDK (구 @google/generative-ai 대체)
@prisma/client, @prisma/adapter-libsql     # Prisma 7 + Turso 어댑터
zustand, @tanstack/react-query
tailwindcss, @tailwindcss/postcss
class-variance-authority, clsx, tailwind-merge
lucide-react
@radix-ui/react-dialog, @radix-ui/react-tabs
@radix-ui/react-select, @radix-ui/react-popover
@radix-ui/react-progress
sonner
date-fns
docx, exceljs, pdfmake, file-saver         # PDF: pdfmake (구 @react-pdf/renderer 대체)
googleapis, next-auth@5
zod
@fullcalendar/core, @fullcalendar/react
@fullcalendar/daygrid, @fullcalendar/interaction
```

### devDependencies
```
typescript, @types/react, @types/react-dom, @types/file-saver, @types/pdfmake
prisma                                      # Prisma 7 CLI
eslint, eslint-config-next
prettier, prettier-plugin-tailwindcss
```

---

## 13. 구현 로드맵

| Phase | 내용 | 핵심 파일 |
|-------|------|-----------|
| **Phase 1** | 프로젝트 초기화 + DB + UI 기반 + 교회 프로필 | `prisma/schema.prisma`, `profile/page.tsx` |
| **Phase 2** | 교회력 엔진 + Gemini 연동 | `lib/liturgical/calendar.ts`, `lib/gemini/client.ts` |
| **Phase 3** | **목회계획 7단계 위자드** (파일 업로드, 전년도 진단, 분기/월별 주제, 부서 KPI, 증거구절, 예산/인력) | `plan/PlanWizard.tsx`, `api/plan/upload/` |
| **Phase 4** | 설교일정 배치 생성 (29회 호출 엔진) + 편집 UI | `lib/gemini/batch.ts`, `sermon/page.tsx` |
| **Phase 5** | 캘린더 뷰 + Word/Excel/PDF 내보내기 | `lib/export/*.ts`, `calendar/*.tsx` |
| **Phase 6** | Google Calendar 연동 | `lib/google/calendar.ts` |
| **Phase 7** | 에러처리 + 반응형 + 배포 준비 | |

---

## 14. 환경 변수

```env
# Gemini AI
GEMINI_API_KEY=

# Google OAuth (Calendar 연동용)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# NextAuth
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000

# Database (로컬 개발)
DATABASE_URL=file:./dev.db

# Database (프로덕션 - Turso)
# TURSO_DATABASE_URL=libsql://your-db.turso.io
# TURSO_AUTH_TOKEN=your-token
```

---

## 15. 검증 방법

1. **교회력 계산**: 2026년 부활절 = 4월 5일, 2027년 = 3월 28일 검증
2. **Gemini 응답**: 66권 장/절 데이터로 성경 본문 존재 여부 후처리 검증
3. **문서 출력**: Word/Excel/PDF 각각 다운로드 후 정상 열기 확인
4. **Google Calendar**: OAuth 인증 → 이벤트 등록 → 캘린더 확인
5. **설교 일정**: 573회 전체 생성 완료 + 날짜 누락 없음 확인
