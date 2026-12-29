'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/', label: '전체' },
  { href: '/updates', label: '게임 업데이트' },
  { href: '/news', label: '게임 뉴스' },
]

export function MainNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="주요 메뉴" className="mx-auto max-w-6xl px-4">
      <ul className="flex">
        {NAV_ITEMS.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
          return (
            <li key={item.href} className="flex-1 sm:flex-none">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-11 items-center justify-center border-b-2 px-4 text-[15px] font-medium transition-colors sm:px-5',
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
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
