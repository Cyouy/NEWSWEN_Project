'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { getCompanies, getCompany } from '@/lib/companies'
import { listHref, safeListHref } from '@/lib/list-url'
import { cn } from '@/lib/utils'

const tabs = [{ id: '', name: '전체 게임사·플랫폼' }, ...getCompanies()]

export function CompanyNav() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const from = pathname.startsWith('/issues/') ? safeListHref(searchParams.get('from')) : undefined
  const [contextPath, contextQuery] = from ? from.split('?') : [pathname, searchParams.toString()]
  const contextParams = new URLSearchParams(contextQuery)
  const current = getCompany(contextParams.get('company') ?? undefined)

  return (
    <nav aria-label="게임사 및 플랫폼" className="border-t bg-card">
      <ul className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2">
        {tabs.map(({ id, name }) => {
          const active = contextPath === '/news' && id === (current?.id ?? '')
          const sort = contextParams.get('sort') === 'important' ? 'important' : undefined

          return (
            <li key={id} className="flex shrink-0 items-center gap-1.5">
              {id === 'steam' && <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border" />}
              <Link
                href={listHref('/news', { company: id, sort })}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border px-3.5 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-8 sm:min-h-0',
                  active
                    ? 'border-primary/25 bg-accent font-bold text-secondary-foreground'
                    : 'border-transparent font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
