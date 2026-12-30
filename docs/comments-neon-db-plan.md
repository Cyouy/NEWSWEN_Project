# NEWSWEN 무기명 댓글 기능 작업 계획 (Vercel Neon Postgres)

> 작성일: 2026-12-30
>
> 상위 계획: [NEWSWEN MVP 개발 페이즈 계획](game-feed-mvp-development-phases.md) (`8단계. 무기명 댓글`)
>
> 디자인 기준: [NEWSWEN 디자인 명세](newswen-design.md) (`C 구성 × B 톤·형태`)
>
> 상태: **구현 및 운영 검증 완료 (2026-12-31)**. 단계별 결과는 [구현 및 인수 기록](game-feed-mvp-implementation-log.md)에 기록했다.

---

## 1. 목적과 확정 요구사항

기존 비회원·정적 JSON 기반 NEWSWEN 서비스의 구조는 그대로 유지하면서, 기사·업데이트 상세(`/issues/[id]`)에 **가장 단순한 외부 DB(Vercel Neon Postgres)**를 연결해 누구나 무기명으로 의견을 남길 수 있게 한다.

| 항목 | 확정 사양 |
| --- | --- |
| **데이터베이스** | Vercel Marketplace **Neon Postgres** (`neon`, 드라이버: `@neondatabase/serverless`) |
| **환경 변수** | `DATABASE_URL` (Vercel 자동 주입, 로컬 개발 시 `vercel.cmd env pull .env.local`) |
| **작성 방식** | 비회원·무기명 누구나 작성 가능 |
| **닉네임 입력란** | 포함 (선택 입력, 미입력·공백 시 기본값 `익명`, 최대 20자) |
| **본인 삭제** | **익명 비밀번호** 입력 후 일치 시 본인 댓글만 삭제 (최소 4자~최대 32자) |
| **안전장치** | 입력 검증, 공개 `issueId` 확인, 비밀번호 솔트 해시, SQL 파라미터 바인딩, XSS 차단, DB 기반 도배 방지, 허니팟, 에러 마스킹 |
| **비범위 (제외)** | 회원가입/로그인, 대댓글, 좋아요, 댓글 수정, 신고/관리자 콘솔, 실시간 웹소켓 |

---

## 2. 사전 점검 결과 (2026-12-30)

- **Vercel CLI 연동 상태:** `simonjm01-2955/newswen` 연결 완료 (`Vercel CLI 69.11.1`)
- **현재 스토리지 리소스:** `vercel.cmd integration list` → 연결된 DB 없음 (`No resources found`)
- **Neon 이용 가능 여부:** `vercel.cmd integration discover`에서 `neon` (`Neon · Backend for apps and agents`) 확인 완료
- **권장 설치 절차 (승인 후 실행):**
  1. `vercel.cmd install neon` *(또는 Vercel 대시보드 → Storage → Create Database → Neon Free 티어 생성 후 `newswen` 연결)*
  2. `vercel.cmd env pull .env.local` *(로컬 개발용 `DATABASE_URL` 수신 — `.gitignore`에 의해 커밋 제외됨)*
  3. `npm install @neondatabase/serverless` *(또는 프로젝트 매니저 정책에 맞춰 설치, `packageManager: pnpm@12.3.4` 참고)*
- **기존 구조 호환성:** `/issues/[id]`가 이미 동적 서버 렌더링(`ƒ`)이고 `app/api/`가 비어 있어 충돌 없이 추가 가능

---

## 3. DB 스키마 설계 (테이블 1개 + 보조 인덱스 2개)

Neon SQL Editor(또는 초기화 스크립트 1회 실행)로 생성한다.

```sql
CREATE TABLE IF NOT EXISTS comments (
  id BIGSERIAL PRIMARY KEY,
  issue_id TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '익명',
  content TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_issue_created
  ON comments (issue_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_comments_ip_created
  ON comments (ip_hash, created_at DESC);
```

- **`id`:** 댓글 고유 번호 (`BIGSERIAL`)
- **`issue_id`:** 콘텐츠 ID (`data/contents.json`의 공개 ID와 매칭)
- **`nickname`:** 표시 이름 (기본값 `'익명'`, 최대 20자)
- **`content`:** 댓글 본문 (2~500자)
- **`password_hash`:** `${saltHex}:${derivedKeyHex}` 형식 (`crypto.scrypt` 해시 — **클라이언트 절대 미반환**)
- **`ip_hash`:** `HMAC-SHA256` 또는 `SHA-256(salt + ip)` 해시 (**원본 IP 미저장**, 도배 방지 전용, **클라이언트 절대 미반환**)
- **`created_at`:** 작성 시각 (`TIMESTAMPTZ`)

API의 `id`는 `BIGSERIAL`의 정밀도를 유지하도록 문자열로 반환한다.

---

## 4. API 계약 (`app/api/comments/route.ts`)

> 구현 전 `node_modules/next/dist/docs/`의 Route Handlers 문서를 먼저 확인한다.

### `GET /api/comments?issueId=<id>`
- **검증:** `issueId`가 비어 있거나 존재하지 않는(또는 비공개 시연) 콘텐츠이면 `404`
- **동작:** `SELECT id, issue_id, nickname, content, created_at FROM comments WHERE issue_id = $1 ORDER BY created_at DESC LIMIT 100`
- **응답 (`200`):** `{ comments: Array<{ id, issueId, nickname, content, createdAt }>, count: number }`
- **캐시:** `Cache-Control: no-store`

### `POST /api/comments`
- **요청 JSON:** `{ issueId, nickname?, content, password, website? }` *(여기서 `website`는 허니팟 숨김 필드)*
- **검증 & 안전장치:**
  1. 같은 `Origin` 검사 *(불일치 시 `403`, 개발 환경 `localhost` 허용)*
  2. 허니팟 필드(`website`)에 값이 있으면 봇으로 간주하고 DB 저장 없이 `200`/`201` 더미 성공 응답(또는 `400`) 처리
  3. `issueId`가 실제 공개 콘텐츠인지 서버(`getIssueById`)에서 검증 *(없으면 `404`)*
  4. `nickname`: trim 후 빈 문자열이면 `'익명'`, 최대 20자, 제어 문자 제거
  5. `content`: trim 후 2자 이상 500자 이하, 연속 공백/제어 문자 정리
  6. `password`: 4자 이상 32자 이하 필수 (공백만 허용 불가)
  7. **도배 방지 (DB 기반 IP 해시 rate limit):**
     - 동일 `ip_hash` 기준 최근 **10초 내 1건 초과** 시 `429` (`잠시 후 다시 작성해 주세요.`)
     - 동일 `ip_hash` 기준 최근 **1시간 내 20건 초과** 시 `429` (`작성 한도를 초과했습니다. 잠시 후 이용해 주세요.`)
  8. `crypto.scrypt` + 16바이트 랜덤 솔트로 `password_hash` 생성
- **응답 (`201`):** `{ comment: { id, issueId, nickname, content, createdAt } }` (`password_hash`, `ip_hash` 제외)

### `DELETE /api/comments?id=<commentId>` *(또는 JSON body `{ id, password }`)*
- **권장:** URL 쿼리에 비밀번호가 남지 않도록 **JSON body `{ id, password }`** 사용
- **검증 & 안전장치:**
  1. `id` 양의 정수 검증, `password` 4~32자 검증
  2. DB에서 해당 댓글의 `password_hash` 조회 *(없으면 `404`)*
  3. `crypto.scrypt` 재계산 후 **`crypto.timingSafeEqual`**로 상수 시간 비교
  4. 불일치 시 `403` (`비밀번호가 일치하지 않습니다.`) — 무차별 대입 억제를 위해 고정 지연(예: 250~400ms) 또는 실패 응답 안내 적용
  5. 일치 시 `DELETE FROM comments WHERE id = $1`
- **응답 (`200`):** `{ deleted: true, id }`

---

## 5. 권장 보안·안정성 안전장치 체크리스트

| 위협 | 대응 방식 |
| --- | --- |
| **SQL 인젝션** | `@neondatabase/serverless` 태그 템플릿/파라미터 바인딩만 사용 (문자열 결합 금지) |
| **XSS (악성 스크립트)** | React JSX 기본 이스케이프로 렌더링 (`dangerouslySetInnerHTML` 사용 금지) |
| **비밀번호 유출** | `scrypt` + 댓글별 16바이트 랜덤 솔트 해시 저장, API 응답/로그에 평문·해시 미포함 |
| **IP 개인정보 저장** | 원본 IP는 저장하지 않고 서버 비밀 솔트(`COMMENT_IP_SALT` 등)로 해시한 `ip_hash`만 저장 |
| **봇·도배 작성** | DB 기반 IP 쿨다운(10초 1건, 1시간 20건) + 숨김 허니팟 필드(`website`) |
| **무효/비공개 ID 오염** | `POST`/`GET` 모두 서버에서 공개 `issueId` 존재 여부 확인 (`getIssueById`) |
| **CSRF / 타 사이트 호출** | `POST`/`DELETE`에서 `Origin` 헤더와 요청 `Host` 대조 검증 |
| **과도한 입력** | 본문 500자, 닉네임 20자, 비밀번호 32자, JSON 본문 크기 상한 및 `LIMIT 100` |
| **DB 장애 전파** | DB 연결 실패/미설정 시 상세 페이지 본문·원문·패치 분석은 **정상 유지**, 댓글 영역만 안내 문구·재시도 표시 |
| **비밀값 노출** | `.env*` Git 제외 유지, Vercel 환경 변수에만 등록 (`NEXT_PUBLIC_` 접두사 절대 금지) |

---

## 6. UI / UX 설계 (`components/issue/comments-section.tsx`)

기존 NEWSWEN 디자인 명세(`B 톤 · rounded-xl · 소프트 섀도 · 4px 리듬 · 모바일 44px 터치 타깃`)를 그대로 따른다.

- **배치 위치:** [app/issues/\[id\]/page.tsx](file:///c:/gwgs%20project/app/issues/%5Bid%5D/page.tsx) 내 **원본 출처 카드 아래, 관련 정보 섹션 위** (`max-w-3xl` 기사 컬럼 내부)
- **구성 요소:**
  1. 헤더: `댓글 N` (`tabular-nums`) + 짧은 안내 (`무기명 · 비밀번호로 본인 삭제`)
  2. 작성 폼 (`rounded-xl`, `bg-card`, `border`):
     - 1행 (PC 2열 / 모바일 1열): **닉네임**(선택, placeholder `익명`) + **비밀번호**(필수, `type="password"`, placeholder `삭제용 비밀번호 (4자 이상)`)
     - 숨김 허니팟 필드: `website` (`sr-only`, `tabIndex={-1}`, `autoComplete="off"`)
     - 본문 `textarea` (2~500자, 실시간 글자 수 `0 / 500` `tabular-nums`)
     - 제출 버튼 (`bg-primary`, 모바일 `min-h-11`, 전송 중 중복 클릭 차단)
  3. 댓글 목록:
     - 최신순 나열, 구분선(`divide-y`), 각 항목: 닉네임(굵게) · 작성일시(`tabular-nums`) · 본문(`whitespace-pre-wrap break-words`) · 우측 `삭제` 버튼
     - `삭제` 클릭 시 인라인 비밀번호 입력창 + `삭제 확인` / `취소` (브라우저 `prompt()` 미사용)
  4. 예외 상태:
     - 댓글 0건: `첫 번째 댓글을 남겨 보세요.`
     - 로딩 오류 / `429` / `403`: 인라인 안내 문구(`text-destructive`, `role="status"`) — 기사 열람 흐름 유지

---

## 7. 파일 변경 계획 (최소 4개 파일 + 환경 설정)

| 파일 | 작업 | 설명 |
| --- | --- | --- |
| `package.json` | 수정 | `@neondatabase/serverless` 의존성 추가 |
| `lib/db.ts` | 신규 | `server-only`, Neon SQL 클라이언트 생성 및 `DATABASE_URL` 검증 |
| `lib/comment-security.ts` | 신규 | 비밀번호 `scrypt` 해시/검증, `ip_hash`, 입력 정제·검증, `Origin` 검증 유틸 |
| `app/api/comments/route.ts` | 신규 | `GET` / `POST` / `DELETE` Route Handler |
| `components/issue/comments-section.tsx` | 신규 | 클라이언트 댓글 목록·작성·비밀번호 삭제 UI |
| `app/issues/[id]/page.tsx` | 수정 | 상세 하단에 `<CommentsSection issueId={issue.id} />` 연결 |

*(선택: 초기 테이블 SQL은 `scripts/comments-schema.sql`로 저장해 재현 가능하게 둔다.)*

---

## 8. 단계별 실행 및 검증 계획

1. **Step 1 · Neon DB 프로비저닝 & 환경 변수 연결**
   - Vercel Marketplace에서 **Neon 무료 티어** 생성 및 `newswen` 프로젝트 연결 (`vercel.cmd install neon` 또는 대시보드)
   - `vercel.cmd env pull .env.local`로 로컬 `DATABASE_URL` 수신 및 `COMMENT_IP_SALT` 랜덤값 등록(Vercel Production/Preview + 로컬)
   - Neon 콘솔 SQL Editor에서 `comments` 테이블·인덱스 생성
2. **Step 2 · 드라이버 설치 & 서버 계층 구현**
   - `node_modules/next/dist/docs/` 내 Route Handlers 문서 확인
   - `@neondatabase/serverless` 설치 → `lib/db.ts`, `lib/comment-security.ts`, `app/api/comments/route.ts` 작성
3. **Step 3 · 댓글 UI 구현 & 상세 연결**
   - `components/issue/comments-section.tsx` 작성 (B 톤, 모바일 44px) → `app/issues/[id]/page.tsx` 연결
4. **Step 4 · 로컬 기능·보안·반응형 검수**
   - 작성(닉네임 입력 / 미입력→`익명`) → 새로고침 유지 확인
   - 본인 삭제(올바른 비밀번호 → 삭제 성공, 틀린 비밀번호 → `403` 차단)
   - 입력 검증(빈 값, 1자, 501자, 비밀번호 3자 이하, 존재하지 않는 `issueId` → `400`/`404`)
   - XSS 페이로드(`<script>alert(1)</script>`)가 단순 텍스트로 렌더링되는지 확인
   - 도배 방지(연속 2회 빠른 요청 → `429`) 및 허니팟 차단 확인
   - DB 미연결 상태에서 기사 본문·패치 분석이 정상 렌더링되는지 확인
   - `tsc --noEmit`, `next build`, Chrome `390 / 1280px` 레이아웃·넘침 확인
5. **Step 5 · Vercel 재배포 및 운영 검증**
   - 기존 방식대로 공개 스테이징 배포(프리뷰 → 운영 `https://newswen.vercel.app`)
   - 운영에서 테스트 댓글 작성 → 조회 → 본인 삭제까지 E2E 확인 후 테스트 데이터 제거
   - [구현 및 인수 기록](game-feed-mvp-implementation-log.md) 갱신 및 Git 커밋·푸시

---

## 9. 구현 전 확인 필요 사항

- **Neon 무료 티어 / 플랜 선택:** DB 생성 시 과금·지역(`iad1` 등 가까운 리전) 선택은 Vercel 대시보드 또는 CLI 프롬프트에서 사용자 확인 후 진행한다.
- **기존 `DATABASE_URL` 이외 환경 변수:** `COMMENT_IP_SALT`를 Vercel Production/Preview와 로컬 `.env.local`에 동일하게(또는 환경별 랜덤 32바이트 hex로) 등록하면 IP 해시 보안이 더 강해진다. (미설정 시 임시 대체 불가하도록 에러 로깅 후 생성 안내)
