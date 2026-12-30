import { SITE, formatDateTime } from '@/lib/site'
import { getLastUpdated } from '@/lib/issues'

export async function SiteFooter() {
  const lastUpdated = await getLastUpdated()
  return (
    <footer className="mt-14 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-4 py-6 text-meta text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-2 font-extrabold tracking-tight text-foreground">
          {SITE.name}
          <span className="font-normal text-muted-foreground">게임 업데이트·뉴스 대시보드</span>
        </span>
        <span className="tabular-nums">
          마지막 갱신 <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time>
        </span>
      </div>
    </footer>
  )
}
