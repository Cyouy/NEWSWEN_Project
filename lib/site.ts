/** 서비스 기본 정보. 서비스명이 확정되면 이 값만 바꾸면 됩니다. */
export const SITE = {
  name: 'Game Feed',
  description: '여러 게임의 업데이트와 뉴스를 한곳에서 확인하는 통합 이슈 대시보드',
}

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
