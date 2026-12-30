'use client'

import { useRouter } from 'next/navigation'
import { startTransition } from 'react'
import { CloudOff } from 'lucide-react'
import { EmptyState } from '@/components/states/empty-state'
import { Button } from '@/components/ui/button'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter()

  function retry() {
    const url = new URL(window.location.href)
    if (url.searchParams.get('demo') === 'error') {
      url.searchParams.delete('demo')
      window.location.replace(url)
      return
    }
    startTransition(() => {
      router.refresh()
      reset()
    })
  }

  return (
    <EmptyState
      icon={<CloudOff />}
      badge="로딩 오류"
      tone="warning"
      title="정보를 불러오지 못했습니다"
      description="일시적인 문제일 수 있습니다. 잠시 후 다시 시도해 주세요."
    >
      <Button onClick={retry} className="min-h-11 px-4 sm:h-10 sm:min-h-0">
        다시 시도하기
      </Button>
    </EmptyState>
  )
}
