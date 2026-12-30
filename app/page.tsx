import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, getLastUpdated, parseListParams, type RawSearchParams } from '@/lib/issues'
import { formatDateTime, SITE } from '@/lib/site'
import { detailHref, listHref } from '@/lib/list-url'
import { ListFilters } from '@/components/filters/list-filters'
import { FeaturedIssueGrid, IssueCardGrid } from '@/components/issue/issue-card'
import { IssueHeadlineList } from '@/components/issue/issue-headline-list'
import { SectionHeader } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'

export default async function HomePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { gameId, sort, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  const [games, lastUpdated, featured, allUpdates, news] = await Promise.all([
    getGames(),
    getLastUpdated(),
    getIssues({ gameId, featured: true, sort: 'important' }),
    getIssues({ gameId, type: 'update', sort }),
    getIssues({ gameId, type: 'news', sort, limit: 6 }),
  ])

  const filters = { game: gameId, sort }
  const from = listHref('/', filters)
  const updates = allUpdates.slice(0, 6)
  const comparisons = allUpdates.filter((issue) => !issue.isDemo && issue.sourceUrl && issue.patchAnalysis?.comparison?.length)
  const comparison = comparisons.find((issue) => issue.currentPatchVersion === issue.patchAnalysis?.version) ?? comparisons[0]
  const lead = comparison ?? featured[0]
  const selected = new Set(lead ? [lead.id] : [])
  const candidates = [...featured, ...allUpdates, ...news]
  const otherGame = lead?.gameId && candidates.find((issue) => issue.gameId && issue.gameId !== lead.gameId && !selected.has(issue.id))
  if (otherGame) selected.add(otherGame.id)
  const followUp = candidates.find((issue) => !selected.has(issue.id) && (
    (issue.schedule && Date.parse(issue.schedule.endsAt) > Date.now()) || issue.connections?.length
  ))
  if (followUp) selected.add(followUp.id)
  for (const issue of featured) {
    if (selected.size === 3) break
    selected.add(issue.id)
  }
  const byId = new Map(candidates.map((issue) => [issue.id, issue]))
  const headlines = [...selected].flatMap((id) => byId.get(id) ?? [])
  const isEmpty = headlines.length + updates.length + news.length === 0

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="home-title" className="flex flex-col gap-4 border-t-2 border-primary pt-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 id="home-title" className="text-article-title font-extrabold tracking-tight text-balance">{SITE.homeTitle}</h1>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">{SITE.homeDescription}</p>
        </div>
        <div className="flex flex-wrap gap-2 lg:shrink-0">
          <Link
            href={comparison ? `${detailHref(comparison.id, from)}#patch-status-heading` : listHref('/updates', filters)}
            className={buttonVariants({ className: 'min-h-11 px-4' })}
          >
            {comparison ? '패치 전후 비교 보기' : '게임 업데이트 보기'}
          </Link>
          <Link href="/my-games" className={buttonVariants({ variant: 'outline', className: 'min-h-11 px-4' })}>관심 게임 보기</Link>
        </div>
      </section>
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
          {headlines.length > 0 && (
            <section aria-labelledby="featured-heading">
              <SectionHeader id="featured-heading" title="주요 게임 소식" featured />
              <FeaturedIssueGrid issues={headlines} showType from={from} />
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
