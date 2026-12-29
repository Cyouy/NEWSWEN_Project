'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import type { Game, IssueType, SortOrder } from '@/lib/types'
import { ISSUE_TYPE_LABEL, SORT_LABEL } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ListFiltersProps {
  games: Game[]
  gameId?: string
  sort: SortOrder
  type?: IssueType
  /** 정보 유형 필터 표시 (검색 결과 화면) */
  showTypeFilter?: boolean
  /** 필터 앞에 텍스트 라벨 표시 */
  showLabels?: boolean
  /** 필터 변경 시 함께 유지할 값 (예: 검색어) */
  preserve?: Record<string, string>
}

export function ListFilters({
  games,
  gameId,
  sort,
  type,
  showTypeFilter = false,
  showLabels = false,
  preserve = {},
}: ListFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()

  function update(key: 'game' | 'sort' | 'type', value: string) {
    const next = new URLSearchParams(preserve)
    const state = { game: gameId ?? '', sort, type: type ?? '', [key]: value }
    if (state.game) next.set('game', state.game)
    if (state.sort !== 'latest') next.set('sort', state.sort)
    if (state.type) next.set('type', state.type)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  return (
    <div
      className={cn(
        'flex gap-2',
        showLabels ? 'flex-col sm:flex-row sm:flex-wrap sm:gap-4' : 'items-center justify-between',
      )}
    >
      {showTypeFilter && (
        <FilterSelect
          label="정보 유형"
          showLabel={showLabels}
          value={type ?? ''}
          onChange={(v) => update('type', v)}
          options={[
            { value: '', label: '전체' },
            { value: 'update', label: ISSUE_TYPE_LABEL.update },
            { value: 'news', label: ISSUE_TYPE_LABEL.news },
          ]}
        />
      )}
      <FilterSelect
        label="게임 선택"
        showLabel={showLabels}
        value={gameId ?? ''}
        onChange={(v) => update('game', v)}
        options={[{ value: '', label: '전체 게임' }, ...games.map((g) => ({ value: g.id, label: g.name }))]}
      />
      <FilterSelect
        label="정렬"
        showLabel={showLabels}
        value={sort}
        onChange={(v) => update('sort', v)}
        options={[
          { value: 'latest', label: SORT_LABEL.latest },
          { value: 'important', label: SORT_LABEL.important },
        ]}
      />
    </div>
  )
}

interface FilterSelectProps {
  label: string
  showLabel: boolean
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}

function FilterSelect({ label, showLabel, value, onChange, options }: FilterSelectProps) {
  return (
    <label className={cn('flex min-w-0 items-center gap-3', showLabel && 'w-full sm:w-auto')}>
      <span
        className={cn(
          showLabel ? 'w-16 shrink-0 text-sm font-medium sm:w-auto' : 'sr-only',
        )}
      >
        {label}
      </span>
      <span className={cn('relative min-w-0', showLabel ? 'flex-1 sm:flex-none' : '')}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full min-w-32 appearance-none rounded-lg border border-input bg-card pr-9 pl-3 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:w-44"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </span>
    </label>
  )
}
