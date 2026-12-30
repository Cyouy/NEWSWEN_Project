export const SITE = {
  name: 'NEWSWEN',
  origin: 'https://newswen.vercel.app',
  homeTitle: '이번 패치, 무엇이 달라졌나',
  homeDescription: '여러 게임의 패치와 점검을 한곳에서 보고, 지금 적용되는 버전과 플레이 영향을 확인하세요.',
  description: '여러 게임의 업데이트와 뉴스를 한곳에서 확인하는 통합 이슈 대시보드',
}

export const HOME_SHARE_TITLE = `${SITE.name} | ${SITE.homeTitle}`

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(d)
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Seoul',
  }).format(d)
}
