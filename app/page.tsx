import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, getLastUpdated, parseListParams, type RawSearchParams } from '@/lib/issues'
import { formatDateTime } from '@/lib/site'
import { ListFilters } from '@/components/filters/list-filters'
import { IssueCardGrid } from '@/components/issue/issue-card'
import { IssueHeadlineList } from '@/components/issue/issue-headline-list'
import { SectionHeader } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'

export default async function HomePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { gameId, sort, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  const [games, lastUpdated, featured, updates, news] = await Promise.all([
    getGames(),
    getLastUpdated(),
    getIssues({ gameId, sort: 'important', limit: 3 }),
    getIssues({ gameId, type: 'update', sort, limit: 6 }),
    getIssues({ gameId, type: 'news', sort, limit: 6 }),
  ])

  const listQuery = new URLSearchParams()
  if (gameId) listQuery.set('game', gameId)
  if (sort !== 'latest') listQuery.set('sort', sort)
  const qs = listQuery.toString() ? `?${listQuery}` : ''
  const isEmpty = featured.length === 0

  return (
    <div className="flex flex-col gap-8">
      <h1 className="sr-only">전체 게임 소식</h1>
      <div className="flex flex-col gap-2">
        <ListFilters games={games} gameId={gameId} sort={sort} />
        <p className="text-sm text-muted-foreground">
          마지막 갱신 <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time>
        </p>
      </div>

      {isEmpty ? (
        <EmptyState
          icon={<Inbox />}
          title="선택한 게임에 등록된 정보가 없습니다"
          description="다른 게임을 선택하거나 필터를 초기화해 주세요."
        >
          <Link href="/" className={buttonVariants({ className: 'h-10 px-4' })}>
            필터 초기화
          </Link>
        </EmptyState>
      ) : (
        <>
          <section aria-labelledby="featured-heading">
            <SectionHeader id="featured-heading" title="주요 게임 소식" />
            <IssueCardGrid issues={featured} showType />
          </section>

          {updates.length > 0 && (
            <section aria-labelledby="updates-heading">
              <SectionHeader id="updates-heading" title="최신 게임 업데이트" moreHref={`/updates${qs}`} />
              <IssueCardGrid issues={updates} />
            </section>
          )}

          {news.length > 0 && (
            <section aria-labelledby="news-heading">
              <SectionHeader id="news-heading" title="최신 게임 뉴스" moreHref={`/news${qs}`} />
              <IssueHeadlineList issues={news} />
            </section>
          )}
        </>
      )}
    </div>
  )
}
