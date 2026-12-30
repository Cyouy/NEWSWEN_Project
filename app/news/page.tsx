import type { Metadata } from 'next'
import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, parseListParams, type RawSearchParams } from '@/lib/issues'
import { listHref } from '@/lib/list-url'
import { ListFilters } from '@/components/filters/list-filters'
import { IssueHeadlineList } from '@/components/issue/issue-headline-list'
import { ListToolbar } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'

export async function generateMetadata({ searchParams }: { searchParams: Promise<RawSearchParams> }): Promise<Metadata> {
  const { company } = await parseListParams(await searchParams)
  return { title: company ? `${company.name} ${company.kind === 'platform' ? '전체 소식' : '뉴스'}` : '게임 뉴스' }
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { gameId, sort, company, newsCategory, type, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  const isPlatform = company?.kind === 'platform'
  const game = isPlatform ? undefined : gameId
  const category = company?.kind === 'publisher' ? newsCategory : undefined
  const selectedType = isPlatform ? type : undefined
  const [games, news] = await Promise.all([
    getGames(),
    getIssues({ gameId: game, type: isPlatform ? type : 'news', sort, companyId: company?.id, newsCategory: category }),
  ])
  const from = listHref('/news', { company: company?.id, game, sort, category, type: selectedType })
  const reset = listHref('/news', { company: company?.id, sort: isPlatform ? sort : undefined })
  const companyGames = company?.kind === 'publisher' ? games.filter((entry) => entry.companyIds?.includes(company.id)) : games

  return (
    <>
      <ListToolbar title={company ? `${company.name} ${isPlatform ? '전체 소식' : '뉴스'}` : '게임 뉴스'} count={`등록된 정보: ${news.length}건`}>
        <ListFilters
          games={companyGames}
          gameId={game}
          sort={sort}
          type={selectedType}
          newsCategory={category}
          showTypeFilter={isPlatform}
          showGameFilter={!isPlatform}
          showCategoryFilter={company?.kind === 'publisher'}
          showLabels={Boolean(company)}
          preserve={company ? { company: company.id } : undefined}
        />
      </ListToolbar>
      {news.length > 0 ? (
        <IssueHeadlineList issues={news} showType={isPlatform} from={from} />
      ) : (
        <EmptyState
          icon={<Inbox />}
          badge={isPlatform ? '스팀 유형 0건' : '결과 없음'}
          title={isPlatform ? '선택한 유형의 스팀 소식이 없습니다' : '조건에 맞는 뉴스가 없습니다'}
        >
          <Link href={reset !== from || !company ? reset : '/news'} className={buttonVariants({ className: 'min-h-11 px-4 sm:h-10 sm:min-h-0' })}>
            {isPlatform && selectedType ? '전체 유형 보기' : reset !== from || !company ? '필터 초기화' : '전체 뉴스 보기'}
          </Link>
        </EmptyState>
      )}
    </>
  )
}
