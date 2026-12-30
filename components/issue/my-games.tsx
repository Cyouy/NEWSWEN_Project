'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { detailHref } from '@/lib/list-url'
import { formatDate } from '@/lib/site'
import { ISSUE_TYPE_LABEL, type Game, type Issue } from '@/lib/types'

export type FavoriteIssue = Pick<Issue, 'id' | 'gameId' | 'gameName' | 'title' | 'summary' | 'publishedAt' | 'type'>

const storageKey = 'newswen.favorite-games.v1'
const storageWarning = '브라우저 저장 공간에 접근할 수 없어 이 화면에서만 관심 게임이 유지됩니다.'

function decodeGames(raw: string | null): string[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string'))] : []
  } catch {
    return []
  }
}

export function MyGames({ games, issues }: { games: Pick<Game, 'id' | 'name'>[]; issues: FavoriteIssue[] }) {
  const [saved, setSaved] = useState<string[] | null>(null)
  const [warning, setWarning] = useState('')
  const selectedIds = new Set(games.filter(({ id }) => saved?.includes(id)).map(({ id }) => id))
  const results = issues.filter(({ gameId }) => gameId !== null && selectedIds.has(gameId))

  useEffect(() => {
    try {
      setSaved(decodeGames(window.localStorage.getItem(storageKey)))
    } catch {
      setSaved([])
      setWarning(storageWarning)
    }

    function sync(event: StorageEvent) {
      if (event.key === null || event.key === storageKey) setSaved(decodeGames(event.newValue))
    }

    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function toggle(id: string) {
    const next = selectedIds.has(id) ? [...selectedIds].filter((savedId) => savedId !== id) : [...selectedIds, id]
    setSaved(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
      setWarning('')
    } catch {
      setWarning(storageWarning)
    }
  }

  return (
    <section aria-labelledby="my-games-heading" className="flex flex-col gap-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="my-games-heading" className="text-page-title font-extrabold tracking-tight">관심 게임</h1>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-secondary-foreground hover:underline focus-visible:outline-2">
          전체 소식 보기
        </Link>
      </header>

      <fieldset disabled={saved === null} className="min-w-0 rounded-xl border bg-card p-4 shadow-[var(--shadow-card)] sm:p-5">
        <legend className="px-1 font-bold">게임 선택</legend>
        <p className="mb-3 text-sm text-muted-foreground">선택한 게임의 소식을 모아봅니다. 선택은 이 브라우저에 저장됩니다.</p>
        <div className="flex flex-wrap gap-2">
          {games.map((game) => (
            <button key={game.id} type="button" aria-pressed={selectedIds.has(game.id)} onClick={() => toggle(game.id)}
              className={buttonVariants({ variant: selectedIds.has(game.id) ? 'default' : 'outline', className: 'min-h-11 max-w-full px-3' })}>
              {game.name}
            </button>
          ))}
        </div>
        {warning && <p role="status" className="mt-3 text-sm text-destructive">{warning}</p>}
      </fieldset>

      {saved === null && <p role="status" className="text-sm text-muted-foreground">관심 게임을 불러오는 중입니다.</p>}
      {saved !== null && (
        <section aria-labelledby="favorite-feed-heading" className="flex flex-col gap-3">
          <h2 id="favorite-feed-heading" className="text-lg font-extrabold">관심 게임 소식 <span className="tabular-nums">{results.length}건</span></h2>
          {results.length === 0 ? (
            <p role="status" className="text-sm text-muted-foreground">
              {selectedIds.size ? '선택한 게임의 등록된 소식이 없습니다.' : '관심 있는 게임을 선택해 주세요.'}
            </p>
          ) : (
            <ul className="divide-y rounded-xl border bg-card shadow-[var(--shadow-card)]">
              {results.map((issue) => (
                <li key={issue.id}>
                  <Link href={detailHref(issue.id, '/my-games')} className="flex min-h-11 flex-col gap-1 rounded-md p-4 hover:bg-accent/45 focus-visible:outline-2 focus-visible:-outline-offset-2">
                    <span className="flex flex-wrap gap-x-2 text-xs font-medium text-muted-foreground">
                      {issue.gameName} · {ISSUE_TYPE_LABEL[issue.type]} · <time dateTime={issue.publishedAt}>{formatDate(issue.publishedAt)}</time>
                    </span>
                    <span className="font-bold">{issue.title}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{issue.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </section>
  )
}
