'use client'

import { useRouter } from 'next/navigation'
import { startTransition } from 'react'
import { CloudOff } from 'lucide-react'
import { EmptyState } from '@/components/states/empty-state'
import { Button } from '@/components/ui/button'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter()

  function retry() {
    startTransition(() => {
      router.refresh()
      reset()
    })
  }

  return (
    <EmptyState
      icon={<CloudOff />}
      title="정보를 불러오지 못했습니다"
      description="일시적인 문제일 수 있습니다. 잠시 후 다시 시도해 주세요."
    >
      <Button onClick={retry} className="h-10 px-4">
        다시 시도하기
      </Button>
    </EmptyState>
  )
}
