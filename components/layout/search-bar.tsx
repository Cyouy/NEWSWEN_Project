'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const SEARCH_INPUT_ID = 'site-search'

export function SearchBar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentQuery = pathname === '/search' ? (searchParams.get('q') ?? '') : ''
  const inputRef = useRef<HTMLInputElement>(null)
  const [showHint, setShowHint] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = (inputRef.current?.value ?? '').trim()
    if (!value) {
      setShowHint(true)
      inputRef.current?.focus()
      return
    }
    setShowHint(false)
    router.push(`/search?q=${encodeURIComponent(value)}`)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault()
    }
  }

  return (
    <form role="search" action="/search" onSubmit={handleSubmit} className="flex flex-col gap-1">
      <div className="flex gap-2">
        <label htmlFor={SEARCH_INPUT_ID} className="sr-only">
          검색어
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            key={currentQuery}
            ref={inputRef}
            id={SEARCH_INPUT_ID}
            type="search"
            name="q"
            required
            defaultValue={currentQuery}
            onKeyDown={handleKeyDown}
            onChange={() => showHint && setShowHint(false)}
            placeholder="게임명, 제목, 키워드 검색"
            aria-describedby={showHint ? 'search-hint' : undefined}
            className="h-11 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <Button type="submit" className="h-11 px-5 text-sm font-semibold">
          검색
        </Button>
      </div>
      {showHint && (
        <p id="search-hint" role="status" className="text-sm text-destructive">
          검색어를 입력해 주세요.
        </p>
      )}
    </form>
  )
}
