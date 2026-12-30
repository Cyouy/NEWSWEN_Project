'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { safeListHref } from '@/lib/list-url'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/', label: '전체' },
  { href: '/updates', label: '게임 업데이트' },
  { href: '/news', label: '게임 뉴스' },
  { href: '/my-games', label: '관심 게임' },
]

export function MainNav() {
  const pathname = usePathname()
  const params = useSearchParams()
  const from = pathname.startsWith('/issues/') ? safeListHref(params.get('from')) : undefined
  const activePath = from ? from.split('?')[0] : pathname

  return (
    <nav aria-label="주요 메뉴" className="border-t bg-card">
      <ul className="mx-auto flex max-w-6xl px-4">
        {NAV_ITEMS.map((item) => {
          const active = activePath === item.href
          return (
            <li key={item.href} className="flex-1 sm:flex-none">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-11 items-center justify-center px-1 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5 sm:text-[15px]',
                  active
                    ? 'font-bold text-secondary-foreground after:absolute after:inset-x-2 after:bottom-0 after:h-[2.5px] after:bg-primary'
                    : 'font-medium text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
