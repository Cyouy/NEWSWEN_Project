---
name: Los Angeles (뉴스 매거진 시안)
slug: los-angeles-magazine
category: news
source: 업로드 이미지 1장 (PC 홈, 736×1472)
last_updated: "2026-12-30"
lang: ko
status: draft   # 이미지 판독값
colors:
  black: oklch(0.000 0.000 0)   # #000000 — 제목, 반전 블록 배경
  ink: oklch(0.248 0.000 0)   # #212121 — 섹션 굵은 선 (추출)
  gray-700: oklch(0.398 0.000 0)   # #474747 — 요약 본문 (추출)
  gray-500: oklch(0.667 0.000 0)   # #949494 — 날짜·캡션 (추출)
  gray-200: oklch(0.931 0.000 0)   # #E8E8E8 — 1px 구분선 (추정)
  white: oklch(1.000 0.000 0)   # #FFFFFF — 페이지 배경
  blue-500: oklch(0.636 0.056 240)   # #6C90AA — 카테고리 라벨, 현재 메뉴 밑줄 (추출, 안티앨리어싱 영향)
  blue-100: oklch(0.892 0.039 221)   # #C0E2EE — 구독 버튼 배경 (추출)
  blue-800: oklch(0.451 0.039 229)   # #3F5A67 — 구독 버튼 글자 (추출)
  # Semantic roles
  bg: "{colors.white}"
  bg-inverse: "{colors.black}"
  fg: "{colors.black}"
  fg-secondary: "{colors.gray-700}"
  fg-tertiary: "{colors.gray-500}"
  fg-on-inverse: "{colors.white}"
  accent: "{colors.blue-500}"
  accent-surface: "{colors.blue-100}"
  rule-strong: "{colors.ink}"
  border: "{colors.gray-200}"
fonts:   # 글꼴명은 모양으로 고른 대체안
  serif: "'DM Serif Text', 'Noto Serif KR', Georgia, serif"
  sans: "'Libre Franklin', 'Noto Sans KR', Arial, sans-serif"
typography:   # CSS px 추정 (원본 폭 약 1470px 가정)
  display:   # 반전 피처 제목
    fontFamily: "{fonts.serif}"
    fontSize: 36px
    lineHeight: 42px
    fontWeight: 400
  headline-xl:   # 대표 기사 제목
    fontFamily: "{fonts.serif}"
    fontSize: 28px
    lineHeight: 34px
    fontWeight: 400
  section:   # 섹션 제목
    fontFamily: "{fonts.sans}"
    fontSize: 30px
    lineHeight: 36px
    fontWeight: 800
  headline-m:   # 카드 제목
    fontFamily: "{fonts.serif}"
    fontSize: 20px
    lineHeight: 25px
    fontWeight: 400
  headline-s:   # 사이드바·작은 카드 제목
    fontFamily: "{fonts.serif}"
    fontSize: 17px
    lineHeight: 22px
    fontWeight: 400
  body:   # 요약
    fontFamily: "{fonts.serif}"
    fontSize: 17px
    lineHeight: 23px
    fontWeight: 400
  nav:   # 메뉴
    fontFamily: "{fonts.sans}"
    fontSize: 15px
    lineHeight: 20px
    fontWeight: 700
  meta:   # 날짜·저자·캡션
    fontFamily: "{fonts.sans}"
    fontSize: 14px
    lineHeight: 18px
    fontWeight: 400
  label:   # 카테고리, 대문자
    fontFamily: "{fonts.sans}"
    fontSize: 13px
    lineHeight: 16px
    fontWeight: 700
spacing:
  spacing-100: 4px
  spacing-200: 8px
  spacing-300: 12px
  spacing-400: 16px
  spacing-600: 24px
  spacing-800: 32px
  spacing-1000: 40px
layout:
  container: 1160px
  main: 860px
  sidebar: 256px
  gutter: 44px
  grid-gap: 34px
rounded:
  radius-none: 0px
  radius-2: 2px
  radius-round: 9999px
elevation:
  none: none
---

# Los Angeles 뉴스 매거진 — design.md

흰 지면에 세리프 헤드라인, 굵은 산세리프 섹션명, 검은 선으로 위계를 만드는 신문형 매거진 홈이다.

> **판독 기준.** 이미지 한 장을 분석했다. 색은 픽셀에서 추출했고, 크기는 원본이 약 절반으로 축소됐다고 가정해 환산했다. 글꼴, hover, 모바일 동작은 추정 또는 제안이다.

## Brand & Style
- **신문의 문법:** 블랙레터 제호, 세리프 헤드라인, 가로·세로 구분선을 쓴다.
- **절제된 색:** 흑백이 중심이고 옅은 파랑만 강조에 쓴다. 색감은 사진이 담당한다.
- **리듬:** 목록형 그리드 사이에 검은 반전 피처를 넣어 흐름을 끊는다.

## Colors
본문과 제목은 무채색이다. `{colors.accent}`는 카테고리 라벨과 현재 메뉴, `{colors.accent-surface}`는 구독 버튼에 쓴다. 작은 파랑 글자는 흰 배경에서 대비가 낮을 수 있어 구현 때 4.5:1을 확인하고 필요하면 `{colors.blue-800}`을 쓴다.

## Typography
헤드라인과 요약은 `serif`, 섹션명·메뉴·메타는 `sans`다. 섹션명은 800 굵기, 헤드라인은 크기로 위계를 만든다. 카테고리 라벨은 대문자다. 제호는 별도 블랙레터 로고로 다루며 본문 글꼴로 쓰지 않는다.

## Spacing & Layout
- **2단 영역:** 상단과 Food 구간은 본문(`{layout.main}`)과 사이드바(`{layout.sidebar}`)로 나누고 사이에 1px 세로선을 둔다.
- **전폭 영역:** Business, Lifestyle, Sport, Columnists는 `{layout.container}` 전체를 쓴다.
- **열 구성:** 대표 하단 3열, Business 5열, Sport 4열, Columnists 3열.
- **간격:** 섹션 사이는 약 `{spacing.spacing-1000}`, 이미지와 제목 사이는 `{spacing.spacing-400}`.

## Rounded
사진과 블록은 직각이다. 버튼은 `{rounded.radius-2}` 정도, 인물 사진과 SNS 버튼만 원형이다.

## Elevation & Depth
그림자를 쓰지 않는다. 섹션 시작은 2px `{colors.rule-strong}`, 항목 구분은 1px `{colors.border}`다.

## Shapes & Imagery
| 위치 | 비율(근사) |
|---|---|
| 대표 사진, Sport | 3:2 |
| 3열·5열 카드, Topic, Popular | 5:4 |
| 칼럼니스트 | 1:1 원형 |

## Components
이름과 코드는 이 문서에서 붙인 것이다.

### masthead
좌측 메뉴·SNS, 중앙 제호, 우측 Subscribe·Login·검색.

```tsx
<Masthead social={links} onSearch={open} />
```

### primary-nav
가운데 정렬 가로 메뉴. 현재 항목은 `{colors.accent}` 2px 밑줄, 하위 메뉴는 작은 화살표, 항목 사이는 옅은 세로선.

```tsx
<PrimaryNav items={menu} current="Home" />
```

### section-header
2px 선 아래에 `{typography.section}` 제목. 더 보기가 있으면 화살표(→)를 붙인다.

```tsx
<SectionHeader title="Business" href="/business" />
```

### lead-story
좌측에 라벨·제목·날짜·댓글 수·요약, 우측에 큰 사진과 캡션. 비율은 약 3:7.

```tsx
<LeadStory article={lead} />
```

### story-card
사진, 선택적 라벨, 세리프 제목의 세로 카드. 테두리와 배경이 없다.

```tsx
<StoryCard article={item} ratio="5/4" />
```

### carousel
Business 5열 목록. 사진 좌우 끝에 반투명 사각 화살표를 겹친다.

```tsx
<Carousel perView={5} items={business} />
```

### feature-banner
검은 배경의 글 영역과 흑백 인물 사진을 약 52:48로 붙인다. 저자 아바타, 이름, 읽는 시간을 둔다.

```tsx
<FeatureBanner article={feature} tone="inverse" />
```

### video-card
`story-card`의 사진 중앙에 재생 아이콘을 겹친다.

```tsx
<StoryCard article={item} media="video" />
```

### columnist
원형 사진 옆에 이름(세리프)과 한 줄 소개. 3열, 세로선 구분.

```tsx
<Columnist person={writer} />
```

### ranked-list
사이드바의 Trending은 글만, Popular는 작은 썸네일과 제목을 가로로 놓는다. 항목 사이는 1px 선.

```tsx
<SideList title="Trending" items={trending} thumbnail={false} />
```

## Do's and Don'ts
**Do** 섹션은 선과 여백으로 나눈다.

**Do** 한 화면의 반전 블록은 핵심 기획 하나에 쓴다.

**Do** 사진 위 컨트롤에는 충분한 대비와 대체 텍스트를 둔다.

**Don't** 카드에 그림자나 큰 둥근 모서리를 넣지 않는다.

**Don't** 강조색을 여러 개로 늘리지 않는다.

**Don't** 시안의 더미 문구, 사진, 광고 배너, 제호를 실제 제품에 옮기지 않는다.

## Responsive Behavior
이미지에는 PC 화면만 있어 아래는 제안이다.

| 폭 | 구성 |
|---|---|
| 1200px 이상 | 현재 구성 |
| 768~1199px | 사이드바를 아래로, 카드 2~3열 |
| 767px 이하 | 1열, 메뉴는 햄버거, 캐러셀은 가로 스와이프 |

## Known Gaps
- Food·Popular 아래와 푸터는 이미지에서 잘렸다.
- hover, focus, 드롭다운, 로딩, 다크 모드는 보이지 않는다.
- 글꼴명, CSS px, 옅은 구분선 색은 원본 CSS로 확인해야 한다.

## References
1. 사용자가 업로드한 화면 이미지 `1798606609789_image.png`
