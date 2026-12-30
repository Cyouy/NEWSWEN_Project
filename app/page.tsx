import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, getLastUpdated, parseListParams, type RawSearchParams } from '@/lib/issues'
import { formatDateTime } from '@/lib/site'
import { listHref } from '@/lib/list-url'
import { ListFilters } from '@/components/filters/list-filters'
import { FeaturedIssueGrid, IssueCardGrid } from '@/components/issue/issue-card'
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
    getIssues({ gameId, featured: true, sort: 'important', limit: 3 }),
    getIssues({ gameId, type: 'update', sort, limit: 6 }),
    getIssues({ gameId, type: 'news', sort, limit: 6 }),
  ])

  const filters = { game: gameId, sort }
  const from = listHref('/', filters)
  const isEmpty = featured.length + updates.length + news.length === 0

  return (
    <div className="flex flex-col gap-8">
      <h1 className="sr-only">전체 게임 소식</h1>
      <div className="flex flex-col gap-2">
        <ListFilters games={games} gameId={gameId} sort={sort} />
        <p className="text-meta text-muted-foreground">
          마지막 갱신 <time dateTime={lastUpdated}>{formatDateTime(lastUpdated)}</time>
        </p>
      </div>

      {isEmpty ? (
        <EmptyState
          icon={<Inbox />}
          badge="결과 없음"
          title="선택한 게임에 등록된 정보가 없습니다"
          description="다른 게임을 선택하거나 필터를 초기화해 주세요."
        >
          <Link href="/" className={buttonVariants({ className: 'min-h-11 px-4 sm:h-10 sm:min-h-0' })}>
            필터 초기화
          </Link>
        </EmptyState>
      ) : (
        <>
          {featured.length > 0 && (
            <section aria-labelledby="featured-heading">
              <SectionHeader id="featured-heading" title="주요 게임 소식" featured />
              <FeaturedIssueGrid issues={featured} showType from={from} />
            </section>
          )}

          {updates.length > 0 && (
            <section aria-labelledby="updates-heading">
              <SectionHeader id="updates-heading" title={sort === 'latest' ? '최신 게임 업데이트' : '주요 게임 업데이트'} moreHref={listHref('/updates', filters)} />
              <IssueCardGrid issues={updates} from={from} />
            </section>
          )}

          {news.length > 0 && (
            <section aria-labelledby="news-heading">
              <SectionHeader id="news-heading" title={sort === 'latest' ? '최신 게임 뉴스' : '주요 게임 뉴스'} moreHref={listHref('/news', filters)} />
              <IssueHeadlineList issues={news} from={from} />
            </section>
          )}
        </>
      )}
    </div>
  )
}
