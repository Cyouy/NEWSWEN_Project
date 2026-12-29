import type { Metadata } from 'next'
import Link from 'next/link'
import { Search, SearchX } from 'lucide-react'
import { getGames, getIssues, parseListParams, type RawSearchParams } from '@/lib/issues'
import { ListFilters } from '@/components/filters/list-filters'
import { IssueHeadlineList } from '@/components/issue/issue-headline-list'
import { ListToolbar } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { FocusSearchButton } from '@/components/states/action-buttons'
import { buttonVariants } from '@/components/ui/button'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>
}): Promise<Metadata> {
  const { q } = await parseListParams(await searchParams)
  return { title: q ? `'${q}' 검색 결과` : '검색' }
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { q, gameId, sort, type, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  if (!q) {
    return (
      <EmptyState
        icon={<Search />}
        title="검색어를 입력해 주세요"
        description="게임명, 정보 제목, 요약, 키워드로 업데이트와 뉴스를 찾을 수 있습니다."
      >
        <FocusSearchButton />
      </EmptyState>
    )
  }

  const [games, results] = await Promise.all([
    getGames(),
    getIssues({ keyword: q, gameId, type, sort }),
  ])

  return (
    <>
      <ListToolbar>
        <h1 className="text-xl font-bold text-pretty">
          <span className="text-primary">{`'${q}'`}</span> 검색 결과 {results.length}건
        </h1>
        <div className="rounded-lg border bg-card p-4">
          <ListFilters
            games={games}
            gameId={gameId}
            sort={sort}
            type={type}
            showTypeFilter
            showLabels
            preserve={{ q }}
          />
        </div>
      </ListToolbar>

      {results.length > 0 ? (
        <IssueHeadlineList issues={results} showType />
      ) : (
        <EmptyState
          icon={<SearchX />}
          title="검색 결과가 없습니다"
          description="검색어의 철자를 확인하거나 다른 검색어를 입력해 보세요. 필터를 적용한 경우 필터 조건도 확인해 주세요."
        >
          <FocusSearchButton />
          <Link href="/" className={buttonVariants({ className: 'h-10 px-4' })}>
            전체 보기
          </Link>
        </EmptyState>
      )}
    </>
  )
}
