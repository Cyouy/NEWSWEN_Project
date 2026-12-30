import Link from 'next/link'
import { Suspense } from 'react'
import { HOME_SHARE_TITLE, SITE } from '@/lib/site'
import { MainNav } from './main-nav'
import { CompanyNav } from './company-nav'
import { SearchBar } from './search-bar'
import { ShareButton } from '@/components/share-button'

export function SiteHeader() {
  return (
    <header className="border-t-2 border-b border-t-primary bg-card">
      <div className="mx-auto flex h-[58px] max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-[13px] font-extrabold text-primary-foreground"
          >
            N
          </span>
          <span className="text-[1.375rem] leading-none font-extrabold tracking-[-0.03em] text-foreground">
            {SITE.name}
          </span>
        </Link>
        <ShareButton label="공유하기" title={HOME_SHARE_TITLE} compactOnNarrowScreens />
      </div>

      <Suspense fallback={<div className="h-11 border-t" />}>
        <MainNav />
      </Suspense>
      <Suspense fallback={<div className="h-12 border-t" />}>
        <CompanyNav />
      </Suspense>

      <div className="border-t bg-card">
        <div className="mx-auto max-w-6xl px-4 py-2.5">
          <Suspense fallback={<div className="h-11" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
