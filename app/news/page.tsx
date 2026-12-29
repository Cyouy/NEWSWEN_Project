import type { Metadata } from 'next'
import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, parseListParams, type RawSearchParams } from '@/lib/issues'
import { ListFilters } from '@/components/filters/list-filters'
import { IssueHeadlineList } from '@/components/issue/issue-headline-list'
import { ListToolbar } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: '게임 뉴스' }

export default async function NewsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { gameId, sort, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  const [games, news] = await Promise.all([getGames(), getIssues({ gameId, type: 'news', sort })])

  return (
    <>
      <ListToolbar title="게임 뉴스" count={`등록된 뉴스: ${news.length}건`}>
        <ListFilters games={games} gameId={gameId} sort={sort} />
      </ListToolbar>
      {news.length > 0 ? (
        <IssueHeadlineList issues={news} />
      ) : (
        <EmptyState
          icon={<Inbox />}
          title="선택한 게임에 등록된 뉴스가 없습니다"
          description="다른 게임을 선택하거나 필터를 초기화해 주세요."
        >
          <Link href="/news" className={buttonVariants({ className: 'h-10 px-4' })}>
            필터 초기화
          </Link>
        </EmptyState>
      )}
    </>
  )
}
