'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
    <Button variant="outline" onClick={handleClick} className="h-10 px-4 text-sm">
      다른 검색어 입력
    </Button>
  )
}

/** 이전 목록으로 돌아가며 검색어·필터 상태(URL)를 그대로 복원합니다. */
export function BackToListButton() {
  const router = useRouter()
  function handleClick() {
    if (window.history.length > 1) router.back()
    else router.push('/')
  }
  return (
    <Button variant="ghost" onClick={handleClick} className="-ml-2 h-10 gap-1 px-2 text-sm">
      <ArrowLeft aria-hidden="true" />
      목록으로 돌아가기
    </Button>
  )
}
