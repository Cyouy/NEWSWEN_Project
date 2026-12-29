import Link from 'next/link'
import { Suspense } from 'react'
import { SITE } from '@/lib/site'
import { MainNav } from './main-nav'
import { SearchBar } from './search-bar'
import { ShareButton } from '@/components/share-button'

export function SiteHeader() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
          >
            GF
          </span>
          <span className="text-lg font-bold tracking-tight">{SITE.name}</span>
        </Link>
        <ShareButton label="공유하기" />
      </div>

      <MainNav />

      <div className="border-t bg-muted/60">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <Suspense fallback={<div className="h-11" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
