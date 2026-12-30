# NEWSWEN 디자인 개선 계획서 (C 구성 × B 톤·형태)

> 작성일: 2026-12-30  
> 기준 명세: [NEWSWEN 디자인 명세](newswen-design.md)  
> 인터랙티브 시안: [newswen-design-preview.html](../design/newswen-design-preview.html) (`확정안 · C구성×B톤`)  
> 참고 문서: [Los Angeles 매거진 시안](../design/los-angeles-magazine-design.md) · [교보문고 KDS 참고](../design/참고디자인.md) · [네이버 뉴스 참고](../design/naver-news-design.md)

---

## 1. 목적과 확정 원칙

본격적인 고도화·검수·재배포에 앞서 확정된 **NEWSWEN 디자인 기준(C 화면 구성 × B 톤·형태)**을 전체 화면(S01~S08)과 공통 컴포넌트에 빈틈없이 적용하기 위한 실행 계획이다.

| 축 | 확정 기준 | 핵심 적용 내용 |
| --- | --- | --- |
| **화면 구성 (C)** | 매거진 에디토리얼 위계 | 홈 주요 소식 `대표 1건(1.45fr) + 보조 2건(1fr)` 비대칭 배치, 굵은 섹션 상단 구분선, 상세 상단 강조선 헤더 프레임 |
| **색상·톤 (B)** | KDS 페리윙클 인디고 | `#F4F5F7` 배경, `#FFFFFF` 표면, `#1B1D22` 본문, `#5055B1` 주 강조, `#EFEFFB` 선택 표면, `#3F4391` 강조 글자, 긍정/주의/오류 시맨틱 분리 |
| **컴포넌트 형태 (B)** | 읽기 중심 미니멀 + 4px 리듬 | `Roboto + Noto Sans KR` 산세리프 체계, `rounded-xl(12px)` 카드·목록 표면, `rounded-lg(8px)` 썸네일·입력, `rounded-full` 탭·칩, `h-[22px]` `rounded-md` 배지, 절제된 소프트 섀도 |
| **탐색·목록 보조** | 기존 구조 유지 + 빠른 스캔 | 기존 헤더 순서(제호·공유 → 메뉴 → 회사·스팀 탭 → 검색), 뉴스·검색·회사·스팀 16:9 가로형 행, `tabular-nums`, `keep-all` |

**제외 원칙**
- 기존 라우트 주소(`/`, `/updates`, `/news`, `/search`, `/issues/[id]`), 데이터 계약(`data/*.json`), 서버 조회 구조, 공유·목록 복귀 규칙은 변경하지 않는다.
- 참고 시스템의 브랜드명·로고·도메인 전용 개념(도서 커머스, 핫트랙스 빨강, 네이버 초록, 세리프 제호 강제 등)은 이식하지 않는다.
- 기존 운영 중 배포본을 덮어쓰는 Vercel 재배포는 로컬 검수와 승인 후 마지막 단계에서 진행한다.

---

## 2. 현재 적용 현황 및 남은 갭 점검 (2026-12-30 기준)

### 2.1 이미 반영 완료된 항목
- **토큰·글꼴:** [app/globals.css](../app/globals.css) — B 톤 색상 토큰, `positive`/`warning`/`destructive`, `--radius: 0.75rem`, 카드 그림자 변수, WCAG AA 11개 색상 조합 대비 검증 완료
- **공통 헤더·탐색:** [site-header.tsx](../components/layout/site-header.tsx), [main-nav.tsx](../components/layout/main-nav.tsx), [company-nav.tsx](../components/layout/company-nav.tsx) — 상단 2px 인디고 바, `N` 심벌 + `NEWSWEN`, 활성 메뉴 `2.5px` 밑줄, 알약형 회사·스팀 탭
- **홈 C 구성:** [app/page.tsx](../app/page.tsx), [issue-card.tsx](../components/issue/issue-card.tsx) — `FeaturedIssueGrid` (`대표 1 + 보조 2`, 모바일 1열 스택 + 보조 썸네일 복원)
- **섹션·목록·배지:** [section-header.tsx](../components/section-header.tsx), [issue-headline-list.tsx](../components/issue/issue-headline-list.tsx), [issue-meta.tsx](../components/issue/issue-meta.tsx), [list-filters.tsx](../components/filters/list-filters.tsx)
- **상세·패치 분석:** [app/issues/[id]/page.tsx](../app/issues/[id]/page.tsx), [patch-analysis.tsx](../components/issue/patch-analysis.tsx) — 상단 3px 강조선 헤더 카드, `rounded-xl` 콘텐츠 카드, 패치 분석 `#EFEFFB` 헤더·3열 요약 바·번호형 본문·이전 패치 경고
- **기초 검증 통과:** `tsc --noEmit` (`EXIT 0`), `scripts/validate-content.mjs` (`16 games / 7 companies / 71 contents`), 로컬 개발 서버(`http://localhost:3001`) 주요 9개 경로 `HTTP 200 OK`

### 2.2 아직 남아 있는 개선·검증 갭

| 우선순위 | 대상 | 현재 상태(갭) | 개선 방향 |
| --- | --- | --- | --- |
| **P1** | [empty-state.tsx](../components/states/empty-state.tsx), [error.tsx](../app/error.tsx), [not-found.tsx](../app/not-found.tsx) | `rounded-lg`·무그림자 상태로 B 카드 규칙(`rounded-xl` + 소프트 섀도)과 불일치, 상태별 아이콘 톤 구분 없음 | `rounded-xl` + `--shadow-card` 통일, `neutral`/`warning`/`danger` 상태 톤 옵션 및 배지 문구 추가 |
| **P1** | [share-button.tsx](../components/share-button.tsx) | `h-10`(40px)으로 모바일 최소 터치 영역(44px) 미만 | 모바일 `min-h-11 sm:h-10` 적용, B 버튼 테두리·호버 상태 정리 |
| **P1** | PC/태블릿/모바일 시각 검수 | HTTP 응답·마크업 스팟 체크만 완료, **실제 브라우저 렌더링 캡처 검수 미실시** | Chrome 390·800·1280px 전 화면(S01~S08) 캡처·줄바꿈·비율·넘침·포커스 검증 |
| **P2** | [issue-image.tsx](../components/issue/issue-image.tsx) 및 상세 캡션 | 16:9 폴백·캡션의 B 톤 정돈 여부 및 이미지 실패 시 높이 유지 재확인 필요 | `rounded-xl` 내부 캡션 구분선·여백 점검 및 이미지 차단 테스트 |
| **P2** | [list-filters.tsx](../components/filters/list-filters.tsx) · 스팀 유형 | 일반 회사 분류는 PC 알약 칩(`#1B1D22` 활성) 적용됨, 스팀 유형 필터의 일관성 및 필터 바 모바일 여백 점검 필요 | PC/모바일 필터 줄바꿈·칩 높이(32px/44px)·포커스 링 균형 점검 |
| **P2** | [site-footer.tsx](../components/layout/site-footer.tsx) · [search-bar.tsx](../components/layout/search-bar.tsx) | 기본 기능 정상, 검색창 포커스 링·플레이스홀더 대비·푸터 구분감 미세 점검 필요 | B 토큰 기반 미세 타이포·간격 조정, 검색 빈 입력 오류 문구(`--destructive`) 시각 확인 |
| **P2** | `next/font` vs 시스템 글꼴 | 빌드 시 외부 네트워크 제한을 고려해 시스템 글꼴(`Roboto`, `Noto Sans KR`) 사용 중 | Windows/macOS/모바일에서 실제 대체 글꼴 렌더링 및 영문·한글 베이스라인 점검 |
| **P3** | 문서·임시 산출물·Git 정리 | `.next/` 내 이전 임시 스테이징 폴더·캡처 파일 존재, 작업 트리 미커밋 | 검수 통과 후 임시 파일 정리, Git 커밋 단위 정리, Vercel 재배포 |

---

## 3. 단계별 실행 계획

### Phase 1. 잔여 UI 컴포넌트 일관화 (P1·P2)
**목표:** S01~S08 모든 화면의 카드·반경·그림자·터치 타깃·상태 색상을 B 톤 기준으로 100% 맞춘다.

1. **예외·빈 상태 (S06) 통일:** [empty-state.tsx](../components/states/empty-state.tsx)에 `rounded-xl`, `shadow-[var(--shadow-card)]`, 선택적 상태 톤(`neutral` / `warning` / `danger`)을 적용하고 [error.tsx](../app/error.tsx), [not-found.tsx](../app/not-found.tsx)에 연결한다.
2. **터치 타깃 & 버튼 정돈:** [share-button.tsx](../components/share-button.tsx), [section-header.tsx](../components/section-header.tsx)의 모바일 조작 영역을 44px(`min-h-11`) 이상으로 맞춘다.
3. **홈 보조 카드·헤드라인 미세 조정:** `FeaturedIssueGrid`에서 대표 카드와 보조 카드 2장의 높이 균형(제목 2줄/3줄, 요약 말줄임, 날짜 정렬)을 실제 공개 데이터 기준으로 다듬는다.
4. **이미지·필터·푸터 마감:** [issue-image.tsx](../components/issue/issue-image.tsx) 캡션/폴백, [search-bar.tsx](../components/layout/search-bar.tsx) 빈 입력 경고, [list-filters.tsx](../components/filters/list-filters.tsx) 모바일 배치, [site-footer.tsx](../components/layout/site-footer.tsx) 하단 여백을 점검한다.

**완료 기준:** 코드 상 구형 토큰(`#3048a3`, `#f6f7fa`, `#edf1fd`, `rounded-lg` 카드 표면 등) 잔존 0건, `tsc --noEmit` 및 `validate-content.mjs` 통과.

---

### Phase 2. 반응형·접근성·상호작용 시각 검수 (P1)
**목표:** 실제 브라우저 렌더링 기준으로 모든 화면과 상태의 결함을 잡는다.

| 화면 | 1280px (PC) | 800px (태블릿) | 390px (모바일) |
| --- | --- | --- | --- |
| **S01 홈** | 주요 소식 `1+2` 높이 균형, 업데이트 3열, 뉴스 행 | 주요 소식 `1+2` 간격, 업데이트 2열 | 1열 스택, 보조 카드 썸네일 복원, 회사 탭 가로 스크롤 |
| **S02 업데이트** | 카드 3열, 패치 분석 배지 정렬 | 카드 2열 | 카드 1열, select 터치 영역 44px |
| **S03·S07·S08 뉴스/회사/스팀** | 168px 썸네일 행, PC 분류 칩 반전 상태 | 줄바꿈·칩 래핑 | 112px 썸네일, 요약 숨김, 모바일 분류 select |
| **S04 검색** | 결과 건수, 필터 유지 초기화 | 2열 없이 행 유지 | 검색창+버튼 44px, 빈 입력 오류 안내 |
| **S05 상세** | 상단 3px 헤더 카드, 패치 분석 3열 요약 바, 추천 카드 | 좌우 여백·관련 정보 2열 | 요약 바 1열 전환, 이전 패치 경고 가독성 |
| **S06 예외·이미지 오류** | 404·오류 카드 톤 및 복구 버튼 | 가운데 정렬 유지 | 이미지 차단 시 16:9 높이 유지 |

**접근성 체크:**
- 키보드 `Tab` / `Shift+Tab` / `Enter`로 검색 → 메뉴 → 회사 탭 → 필터 → 카드 → 상세 복귀 완주 및 포커스 외곽선(`#5055B1`) 확인
- `aria-current`, `aria-pressed`, `role="status"` 동작 및 색 외 텍스트 라벨 병기 확인
- 전체 페이지 가로 스크롤(`scrollWidth <= clientWidth`) 3개 뷰포트 모두 확인 *(모바일 회사 탭 내부 스크롤 제외)*

**완료 기준:** 발견된 시각·반응형 결함 수정 후 재캡처 확인 완료.

---

### Phase 3. 프로덕션 빌드 및 배포 준비 (P3)
**목표:** 디자인 변경본을 안전하게 빌드하고 공개 배포본 품질을 검증한다.

1. `next build` 프로덕션 빌드 통과 확인(타입 검사·데이터 무결성 포함).
2. 로컬 프로덕션 서버(`next start`)에서 공개 상세 50건·시연 상세 21건(404)·편집 이미지 5종·이전 목록 복귀 회귀 검증.
3. [docs/game-feed-mvp-implementation-log.md](game-feed-mvp-implementation-log.md)에 디자인 개선 및 검수 결과 기록.
4. *(사용자 승인 후)* Vercel 프리뷰 → 운영(`https://newswen.vercel.app`) 재배포 및 비회원 HTTP 회귀 검증.
5. *(사용자 승인 후)* `.next/` 임시 산출물 정리 및 Git 커밋 구성.

---

## 4. 완료 체크리스트 (요약)

- [x] Phase 1: `empty-state`, `error`, `not-found`, `share-button` B 톤·44px 터치 타깃 일관화
- [x] Phase 1: 홈 `1+2` 카드 균형 및 `issue-image`·`search-bar`·`list-filters`·`site-footer` 미세 점검
- [x] Phase 2: Chrome 390 / 800 / 1280px 전 화면(S01~S08) 시각 검수 및 결함 수정
- [x] Phase 2: 키보드 탐색·포커스 링·이미지 로딩 실패 16:9 유지·빈 결과 복구 확인
- [x] Phase 3: `next build` 및 로컬 프로덕션 회귀 검증
- [x] Phase 3: 구현 기록 갱신
- [ ] Phase 3: Vercel 재배포(승인 후), 운영 비회원 검증 및 Git 커밋 정리

---

## 5. 관련 문서

- [NEWSWEN 디자인 명세](newswen-design.md)
- [MVP 개발 페이즈 계획](game-feed-mvp-development-phases.md)
- [MVP 구현 및 인수 기록](game-feed-mvp-implementation-log.md)
- [인터랙티브 디자인 시안](../design/newswen-design-preview.html)
