---
name: 네이버 뉴스
slug: naver-news
category: news
url: https://news.naver.com/
last_updated: "2026-12-30"
lang: ko
status: draft   # 실측 전 초안. 토큰 값은 공식 값이 아님
colors:
  naver-green: oklch(0.725 0.201 150)   # #03C75A — 브랜드 식별·선택 표시 (기억에 근거, 미검증) [제안값]
  green-text: oklch(0.524 0.143 150)   # #00803A — 흰 배경의 초록 글자 [제안값]
  white: oklch(1.000 0.000 0)   # #FFFFFF — 표면 [제안값]
  gray-100: oklch(0.972 0.003 248)   # #F4F6F8 — 페이지 배경 [제안값]
  gray-300: oklch(0.929 0.006 240)   # #E4E8EB — 1px 구분선 [제안값]
  gray-600: oklch(0.543 0.011 253)   # #6B7076 — 언론사명·시간 [제안값]
  gray-800: oklch(0.382 0.009 261)   # #404348 — 보조 본문 [제안값]
  gray-900: oklch(0.237 0.009 286)   # #1E1E23 — 헤드라인 [제안값]
  red-600: oklch(0.576 0.209 29)   # #D92D20 — 속보·라이브 [제안값]
  # Semantic roles
  bg: "{colors.white}"
  bg-subtle: "{colors.gray-100}"
  border: "{colors.gray-300}"
  fg: "{colors.gray-900}"
  fg-secondary: "{colors.gray-800}"
  fg-tertiary: "{colors.gray-600}"
  accent: "{colors.naver-green}"
  accent-text: "{colors.green-text}"
  live: "{colors.red-600}"
typography:   # 전부 제안값
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif"
  title-l:   # 섹션 제목
    fontSize: 22px
    lineHeight: 30px
    fontWeight: 700
  title-m:   # 블록 제목·대표 헤드라인
    fontSize: 18px
    lineHeight: 26px
    fontWeight: 700
  headline:   # 기사 제목
    fontSize: 15px
    lineHeight: 22px
    fontWeight: 500
  body:   # 요약
    fontSize: 14px
    lineHeight: 21px
    fontWeight: 400
  caption:   # 언론사·시간
    fontSize: 12px
    lineHeight: 18px
    fontWeight: 400
spacing:   # 제안값, 4px 배수
  spacing-100: 4px
  spacing-200: 8px
  spacing-300: 12px
  spacing-400: 16px
  spacing-600: 24px
  spacing-800: 32px
rounded:   # 제안값
  radius-4: 4px
  radius-8: 8px
  radius-round: 9999px
elevation:   # 제안값
  shadow-float: 0px 4px 12px 0px oklch(0 0 0 / 0.10)
---

# 네이버 뉴스 — design.md

네이버 뉴스는 이용자가 구독한 언론사의 편집과 섹션별 기사를 제공하는 뉴스 서비스다.

> **읽기 전 주의.** news.naver.com 접속이 차단되어 화면·CSS를 실측하지 못했다(2026-12-30). `[src:n]`이 붙은 문장만 공개 기사로 확인한 내용이고, 색·글꼴·간격·컴포넌트 규격은 이 문서가 제안한 값이다. 네이버의 공식 디자인 시스템 문서가 아니다.

## Brand & Style
- **구독 중심:** 2021년 개편에서 PC 뉴스홈은 AI 추천 대신 구독 언론사 뉴스를 모아 보는 구성으로 바뀌었다 [src:2].
- **편집 주체:** 언론사별 영역은 언론사가 직접 고른 기사로 구성된다 [src:2].
- **디자인 방향(제안):** 텍스트 우선, 흰 표면, 얇은 구분선. 색과 이미지는 기사 정보를 돕는 만큼만 쓴다.

## Colors
`{colors.accent}`는 선택 탭의 밑줄, 구독 상태 같은 식별에만 쓴다. 흰 배경의 작은 초록 글자에는 대비를 위해 `{colors.accent-text}`를 쓴다. `{colors.live}`는 속보·생중계 전용이며 글자 라벨을 함께 둔다. 다크 모드 값은 정의하지 않는다.

## Typography
시스템 글꼴을 우선한다. 위계는 크기와 굵기로만 만든다: `title-l` > `title-m` > `headline` > `body` > `caption`. 기사 제목은 최대 2줄, 요약은 2줄에서 말줄임한다.

## Spacing
4px 배수를 쓴다. 제목과 메타 정보는 8px, 기사 행 사이는 12px, 블록 내부는 16px, 블록 사이는 24px.

## Rounded
썸네일과 블록은 8px, 배지는 4px, 구독 버튼과 칩은 원형.

## Elevation & Depth
블록 구분은 1px `{colors.border}`와 `{colors.bg-subtle}` 배경으로 한다. 그림자는 떠 있는 요소(맨 위로 버튼, 레이어)에만 쓴다.

## Shapes
직사각형 목록이 기본이다. 장식 그라데이션과 일러스트를 넣지 않는다.

## Components
아래 이름과 코드는 설명용이며 실제 네이버의 컴포넌트명이 아니다.

### section-tabs
섹션 이동 탭. 선택 항목은 굵은 글자와 2px `{colors.accent}` 밑줄로 표시한다.

```tsx
<SectionTabs value="politics" items={sections} />
```

### press-block
언론사 이름, 구독 버튼, 대표 기사, 기사 목록으로 구성한다. 구독 언론사가 없을 때는 '+' 또는 '구독 설정'으로 추가하게 한다 [src:2].

```tsx
<PressBlock press={press} subscribed={false} articles={articles} />
```

### headline-row
제목과 `{typography.caption}` 메타 정보, 선택적 썸네일. 행 전체를 링크로 만든다.

```tsx
<HeadlineRow title={title} time={time} thumbnail={src} />
```

### issue-list
언론사 편집판의 이슈 영역은 주요 기사를 10개까지 보여 준다(2026년 10월 개편, 이전 6개) [src:1].

```tsx
<IssueList articles={articles.slice(0, 10)} />
```

### briefing-card
아침·저녁 주요 뉴스, 경제지표, 일정을 묶는 카드다 [src:1].

```tsx
<BriefingCard period="evening" items={items} />
```

### feature-section
심층기획 기사는 편집판 하단에 펼친 상태로 보여 준다 [src:1].

```tsx
<FeatureSection articles={features} expanded />
```

### subscribe-bar
PC 우측 영역에서 구독한 언론사·기자·연재를 확인한다(2021년 기준) [src:2].

```tsx
<SubscribeBar press={press} journalists={journalists} series={series} />
```

## Do's and Don'ts
**Do** 언론사명과 게시 시각을 기사마다 확인할 수 있게 한다.

**Do** 선택·속보 상태는 색과 함께 굵기나 글자 라벨로 알린다.

**Do** 본문 글자 대비 4.5:1 이상을 확인한다.

**Don't** 제안값을 네이버 공식 토큰으로 인용하지 않는다.

**Don't** 네이버 로고·워드마크를 다른 제품에 옮겨 쓰지 않는다.

**Don't** 초록을 긴 본문이나 넓은 배경에 쓰지 않는다.

## Responsive Behavior
2021년 12월 PC 뉴스홈은 좁은 3단, 정치·경제·사회 섹션면은 2단으로 보도됐다 [src:3]. 현재 배치와 분기 방식은 확인하지 못했다. 새로 구현할 때의 제안은 PC 3단, 태블릿 2단, 모바일 1단이며 터치 대상은 최소 44px이다.

## Known Gaps
- 색, 글꼴, 크기, 간격, 반경, 그림자 전부 실측 전이다. `naver-green` #03C75A도 이번에 출처를 확인하지 않았다.
- 레이아웃 근거 일부는 2021년 자료라 현재와 다를 수 있다.
- 로고, 아이콘, 모션, 다크 모드, 기사 본문·댓글·랭킹 화면은 다루지 않았다.

## References
1. https://www.fnnews.com/news/202610301508123251 — 2026-10-30, 언론사 편집판 개편
2. https://www.ddaily.co.kr/page/view/2021121511204225924 — 2021-12-15, PC 뉴스홈 구독 개편
3. http://www.apnews.kr/news/articleView.html?idxno=2147613 — 2021-12, PC 뉴스홈 3단 구성
