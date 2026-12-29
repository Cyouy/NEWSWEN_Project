import { SITE, formatDateTime } from '@/lib/site'
import { getLastUpdated } from '@/lib/issues'

export async function SiteFooter() {
  const lastUpdated = await getLastUpdated()
  return (
    <footer className="mt-12 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-foreground">{SITE.name}</span>
          <span>표시되는 모든 게임, 업데이트, 뉴스는 화면 확인용 예시 데이터입니다.</span>
        </div>
        <span>
          마지막 갱신 <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time>
        </span>
      </div>
    </footer>
  )
}
