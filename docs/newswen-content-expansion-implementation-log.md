# NEWSWEN 콘텐츠 확대 구현 및 인수 기록

[추가 개발 계획](newswen-content-expansion-development-plan.md) · [기사 편집 기획서](newswen-content-expansion-and-editorial-plan.md)

## Step 1 · 편집 준비

시범 발행용 신규 업데이트 6건과 뉴스 4건을 선정했다. 발행 전 원문 시점·대상·수치를 확인하며, 변경 내용이 있는 후속 공지는 기존 URL을 공유하더라도 편집상 별도 기사로 등록할 수 있다.

| 유형 | 후보 | 원문 |
| --- | --- | --- |
| 패치 | 롤체 19.1 신규 세트 적용 | [라이엇](https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1/) |
| 패치 | 메이플스토리 1.2.422(2) 긴급 수정 | [넥슨](https://maplestory.nexon.com/News/Notice/All/150670) |
| 패치 | 심즈 4 12월 10일 PC·Mac 수정 | [EA](https://www.ea.com/games/the-sims/the-sims-4/news/update-12-10-2026) |
| 패치 | 퍼스트 디센던트 1.4.12d 지역 이동 오류 수정 | [넥슨](https://tfd.nexon.com/en/news/3615043) |
| 운영 | 스팀 클라이언트 12월 23일 베타 | [Steam](https://steamcommunity.com/groups/SteamClientBeta/announcements/detail/233787838991173736?l=english) |
| 이벤트 | PUBG UNITED 승부 예측 보상 발표 | [PUBG](https://www.pubg.com/en/news/11542) |
| 뉴스 | 로스트아크 서구판 파트 2 장비 개편 예고 | [공식 발표](https://www.playlostark.com/en-us/news/articles/part-2-changes-gear-growth-systems) |
| 뉴스 | 심즈 4 2026 편의성 개선 결산 | [EA](https://www.ea.com/games/the-sims/the-sims-4/news/the-sims-4-quality-of-life-recap-2026) |
| 뉴스 | 명일방주 엔드필드 2.0 일정 | [Gematsu](https://www.gematsu.com/2026/12/arknights-endfield-version-2-0-update-the-pallids-end-launches-january-7-2027) |
| 뉴스 | 스타투유 안드로이드 테스트 일정 | [Gematsu](https://www.gematsu.com/2026/12/startou-stargazer-test-begins-january-11-2027) |

기존 개편 대상은 업데이트 `tft-19-1b`, `tft-19-2`, `tft-19-2b`, `maplestory-1-2-422`, `pubg-44-2`, `valorant-13-11`과 뉴스 `warhammer-dark-heresy-delay`, `steam-winter-sale-2026`, `steam-replay-2026`, `tft-prismatic-pro-circuit`이다.

편집 템플릿은 제목·목록 요약·리드·문단 본문·원문을 공통으로 사용한다. 패치는 버전·적용 대상·변경과 플레이 영향을, 이벤트는 시작·종료·참여 조건을, 뉴스는 발표 주체·배경·남은 일정을 우선 확인한다. 대표 초안을 아래와 같이 검수했다.

- **패치.** 넥슨은 퍼스트 디센던트 1.4.12d에서 지역을 옮길 때 간헐적으로 서버 이동에 실패하던 문제를 수정했다. 스팀·엑스박스·PS5에 적용되며, 접속 중인 이용자는 타이틀 화면으로 돌아간 뒤 다시 접속하면 된다. 원문의 미국 태평양 표준시 12월 29일 오후 5시 55분은 한국 시간 12월 30일 오전 10시 55분이다. [넥슨 원문](https://tfd.nexon.com/en/news/3615043)
- **이벤트.** 크래프톤은 PUBG UNITED 승부 예측 이벤트의 당첨자를 공개했다. 공식 안내의 지급 예정 시점은 한국 시간 12월 22일 오후 4시 전후다. 지급 시각은 계정마다 다를 수 있어 보상 만료는 게임 내 표시를 확인해야 한다. [PUBG 원문](https://www.pubg.com/en/news/11542)
- **뉴스.** EA는 심즈 4의 연간 편의성 개선 내용을 공개했다. 영아 돌봄과 축제 알림 등의 선택지를 추가한 배경으로 이용자 의견을 언급했다. 발표는 올해 반영한 항목을 돌아보는 것으로 개별 업데이트의 배포 일정을 알리는 공지와 구분한다. [EA 원문](https://www.ea.com/games/the-sims/the-sims-4/news/the-sims-4-quality-of-life-recap-2026)

## Step 2 · 기사 상세와 시범 발행

- 신규 기사 10건과 기존 개편 10건 반영. 공개 60건(업데이트 28건, 뉴스 32건). 기존 50건의 ID와 게시일을 비교해 일치함을 확인했다.
- 초기 50건 검증은 `--initial-snapshot`으로 실행한다. 일반 공개 검증은 증가한 기사 수를 허용하며 중복 ID, 빈 기사 문단과 시연 자료로 이어지는 타임라인 링크를 검사한다. 초기 스냅샷 및 오류 재현 자료로 확인했다.
- Chrome 390px·1280px에서 문단형 기사, 구형 상세, 수치 비교, 원문, 롤체 타임라인과 가로 넘침을 점검했다. 타입 검사와 빌드를 통과했다.
- [프리뷰](https://vercel.com/simonjm01-2955/newswen/6fNH973Wn11yhEzZzfVVMsx1twtB)에서 기사 본문과 타임라인을 확인하고 테스트 과정에서 생긴 임시 접근 키를 폐기했다. [시범 운영 배포](https://vercel.com/simonjm01-2955/newswen/2zz1Wcj2exHCikNFMrMdmWMNos7L)의 공개 기사 60건, 검색·스팀 탭, 시연 상세 404와 Neon 댓글 조회를 확인했다.

## Step 3 · 콘텐츠 추가 발행

- 추가 업데이트 9건, 뉴스 6건을 배포했다. 신규 누적 25건(업데이트 15건·뉴스 10건), 기존 개편 10건, 공개 총 75건(업데이트 37건·뉴스 38건)이다. [확대 운영 배포](https://vercel.com/simonjm01-2955/newswen/Dw9MR5C4Bncyop1HDFsDc58wJAfK)에서 공개 상세 75건, 검색·스팀 탭, 시연 상세 404와 Neon 댓글 조회를 확인했다.
- 추가한 업데이트 ID는 `tfd-1-4-11`, `sims4-2026-12-01`, `steam-client-2026-12-16`, `maplestory-mechanic-1-2-422`, `pubg-store-2026-12`, `overwatch-winter-wanderland-2026`, `tfd-december-known-issues`, `wow-forever-2026-12-16`, `tfd-year-end-expedition`이다. 뉴스 ID는 `dragonsword-awakening-500k`, `honkai-star-rail-ff7`, `valorant-vct-pacific-2027-kickoff`, `marvel-iron-man-2027`, `it-takes-another-two-2028`, `wuthering-waves-4-announcement`이다. 기사별 원문과 기준 날짜는 [콘텐츠 파일](../data/contents.json)에 기록했다.
- 두 배치 모두 한국 시간 12월 31일에 운영에 반영했다. 이번 배치에는 이미 게시된 소식의 소급 정리도 포함돼 있어, 최초 공지 시각과 신규 기사 공개 시각이 구분된 경우에만 리드타임을 기록한다. 대표 최신 건인 퍼스트 디센던트 1.4.12d는 원문 적용 시각부터 시범 배포 시작까지 약 16시간이었다. 롤체 주요 패치의 수치와 발표 근거는 재확인했다. 공식 변경점 기반 예상의 검증 상태는 독립적으로 확인할 자료가 확보될 때 갱신한다.

## Step 4 · 필터와 후속 기사

- 업데이트에서 게임·패치/이벤트/점검·운영 분류·정렬을 조합한다. Chrome에서 필터 변경, 기존 필터값을 가진 목록 복귀, 빈 결과와 초기화 경로를 확인했다.
- 시작·종료 시각이 확인된 네 건에 한국 시간과 진행 상태를 적용했다. 종료된 메이플스토리 점검과 진행 중인 퍼스트 디센던트 탐사를 확인했다. 심즈 4 실행 오류의 초기 패치 → 수정 → 자동 복구 흐름과 로스트아크 서구판 이관 후속 공지 등을 연결했다.
- 수집 보조 후보인 [EA 보도자료 RSS](https://news.ea.com/rss/pressrelease.aspx)와 [Steam 플랫폼 소식 RSS](https://store.steampowered.com/feeds/news/app/593110/)가 HTTP 200과 XML 항목을 반환함을 확인했다. 이번 검토는 형식·접근성 확인까지다. 편집 검수와 중복 처리 규칙을 확정한 뒤 후보 수집 구현에 활용할 수 있다.

## Step 5 · 비회원 관심 게임

- 주요 메뉴의 [관심 게임](https://newswen.vercel.app/my-games)에서 공개 게임을 선택하면 해당 게임의 뉴스와 업데이트가 최신순으로 표시된다. 선택은 브라우저에 저장된다.
- Chrome에서 초기 상태, 추가와 해제, 새로고침 유지, 더 이상 제공하지 않는 게임 ID, 저장소 접근 제한, 상세 복귀와 전체 소식 복귀를 확인했다. 실제 이용자 재방문은 운영 후 관찰할 항목으로 기록한다.

## 최종 검토 및 운영 반영

- [최종 프리뷰](https://vercel.com/simonjm01-2955/newswen/5cdg5MTqNty2aWAxcF41gt1nNdt3)에서 관심 게임, 일정, 후속 기사 화면을 검증하고 임시 접근 키를 폐기했다. [최종 운영 배포](https://vercel.com/simonjm01-2955/newswen/5CDeR25a1UiNfBfFv6KB8YiMzszh)는 [NEWSWEN 공개 주소](https://newswen.vercel.app/)에 반영됐다.
- 확정 계획의 Step 1~5와 대조했다. 신규 25건과 기존 개편 10건을 확인했다. 신규 기사 전부에 리드와 본문 문단이 있고, 기존 공개 50건의 ID와 게시일은 보존됐다. 초기 스냅샷 검증을 별도로 확인했고, 운영 데이터·TypeScript 검사와 프로덕션 빌드를 통과했다.
- 데이터 반례로 중복 ID, 빈 문단, 시연 데이터·자기 자신으로 연결되는 기사 링크, 역전된 일정을 각각 차단하는 것을 확인했다.
- 운영에서 공개 상세 75건 모두 HTTP 200, 시연 상세 404, 검색·스팀 탐색, Neon 댓글 조회를 확인했다. 실제 운영 URL을 Chrome에서 열어 390px·1280px 가로 넘침, 패치 타임라인과 비교 표, 분류 필터와 복귀, 일정과 후속 링크, 관심 게임 저장·해제·새로고침·접근 제한 상황을 확인했다.
- RSS는 공급원 확인을 마쳤다. 관심 게임 사용량과 재방문은 기능 시범 이후의 실측 항목으로 남겼다. 문단형 본문으로 개편한 기존 기사는 계획의 시범 범위인 10건이다.
