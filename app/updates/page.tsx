import type { Metadata } from 'next'
import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { getGames, getIssues, parseListParams, type RawSearchParams } from '@/lib/issues'
import { ListFilters } from '@/components/filters/list-filters'
import { IssueCardGrid } from '@/components/issue/issue-card'
import { ListToolbar } from '@/components/section-header'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'
import { listHref } from '@/lib/list-url'

export const metadata: Metadata = { title: '게임 업데이트' }

export default async function UpdatesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { gameId, sort, updateCategory, simulateError } = await parseListParams(await searchParams)
  if (simulateError) throw new Error('예시 오류: 정보를 불러오지 못했습니다.')

  const [games, updates] = await Promise.all([getGames(), getIssues({ gameId, type: 'update', updateCategory, sort })])

  return (
    <>
      <ListToolbar title="게임 업데이트" count={`등록된 업데이트: ${updates.length}건`}>
        <ListFilters games={games} gameId={gameId} sort={sort} updateCategory={updateCategory} showUpdateCategoryFilter showLabels />
      </ListToolbar>
      {updates.length > 0 ? (
        <IssueCardGrid issues={updates} from={listHref('/updates', { game: gameId, sort, category: updateCategory })} />
      ) : (
        <EmptyState
          icon={<Inbox />}
          badge="결과 없음"
          title="선택한 조건에 맞는 업데이트가 없습니다"
          description="게임이나 분류를 바꾸거나 필터를 초기화해 주세요."
        >
          <Link href="/updates" className={buttonVariants({ className: 'min-h-11 px-4 sm:h-10 sm:min-h-0' })}>
            필터 초기화
          </Link>
        </EmptyState>
      )}
    </>
  )
}
