'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { SEARCH_INPUT_ID } from '@/components/layout/search-bar'

export function FocusSearchButton() {
  function handleClick() {
    const input = document.getElementById(SEARCH_INPUT_ID) as HTMLInputElement | null
    if (!input) return
    input.scrollIntoView({ block: 'center', behavior: 'smooth' })
    input.select()
    input.focus()
  }
  return (
    <Button variant="outline" onClick={handleClick} className="min-h-11 px-4 text-sm sm:h-10 sm:min-h-0">
      다른 검색어 입력
    </Button>
  )
}

export function BackToListButton({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className={buttonVariants({
        variant: 'ghost',
        className: '-ml-2 min-h-11 gap-1.5 px-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground sm:h-10 sm:min-h-0',
      })}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      목록으로 돌아가기
    </Link>
  )
}
