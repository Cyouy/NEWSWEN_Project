'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import type { Game, IssueType, NewsCategory, SortOrder, UpdateCategory } from '@/lib/types'
import { ISSUE_TYPE_LABEL, NEWS_CATEGORIES, SORT_LABEL, UPDATE_CATEGORIES } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ListFiltersProps {
  games: Game[]
  gameId?: string
  sort: SortOrder
  type?: IssueType
  /** 정보 유형 필터 표시 (검색 결과 화면) */
  showTypeFilter?: boolean
  showGameFilter?: boolean
  showCategoryFilter?: boolean
  newsCategory?: NewsCategory
  showUpdateCategoryFilter?: boolean
  updateCategory?: UpdateCategory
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
  showGameFilter = true,
  showCategoryFilter = false,
  newsCategory,
  showUpdateCategoryFilter = false,
  updateCategory,
  showLabels = false,
  preserve = {},
}: ListFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const selectedCategory = (showUpdateCategoryFilter ? updateCategory : newsCategory) ?? ''
  const categoryLabel = showUpdateCategoryFilter ? '업데이트 분류' : '뉴스 분류'

  function update(key: 'game' | 'sort' | 'type' | 'category', value: string) {
    const next = new URLSearchParams(preserve)
    const state = { game: gameId ?? '', sort, type: type ?? '', category: selectedCategory, [key]: value }
    if (state.game) next.set('game', state.game)
    if (state.sort !== 'latest') next.set('sort', state.sort)
    if (state.type) next.set('type', state.type)
    if (state.category) next.set('category', state.category)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const categories = [
    { value: '', label: '전체' },
    ...Object.entries(showUpdateCategoryFilter ? UPDATE_CATEGORIES : NEWS_CATEGORIES).map(([value, label]) => ({ value, label })),
  ]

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
      {showGameFilter && (
        <FilterSelect
          label="게임 선택"
          showLabel={showLabels}
          value={gameId ?? ''}
          onChange={(v) => update('game', v)}
          options={[{ value: '', label: '전체 게임' }, ...games.map((g) => ({ value: g.id, label: g.name }))]}
        />
      )}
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
      {(showCategoryFilter || showUpdateCategoryFilter) && (
        <>
          <div className="sm:hidden">
            <FilterSelect
              label={categoryLabel}
              showLabel={showLabels}
              value={selectedCategory}
              onChange={(value) => update('category', value)}
              options={categories}
            />
          </div>
          <fieldset className="hidden w-full flex-wrap items-center gap-2 sm:flex">
            <legend className="sr-only">{categoryLabel}</legend>
            {categories.map(({ value, label }) => {
              const active = value === selectedCategory
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update('category', value)}
                  className={cn(
                    'h-8 rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                    active
                      ? 'border-foreground bg-foreground font-bold text-card'
                      : 'border-border bg-card font-medium text-muted-foreground hover:border-input hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </fieldset>
        </>
      )}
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
          className="h-11 w-full min-w-32 appearance-none rounded-lg border border-input bg-card pr-9 pl-3 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 sm:w-44 sm:text-sm"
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
