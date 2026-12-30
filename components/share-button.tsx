'use client'

import { Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { SITE } from '@/lib/site'

interface ShareButtonProps {
  label: string
  /** 공유할 경로. 없으면 사이트 첫 화면 주소를 공유합니다. */
  path?: string
  title?: string
}

export function ShareButton({ label, path, title }: ShareButtonProps) {
  async function handleShare() {
    const url = new URL(path ?? '/', window.location.origin).toString()
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches

    if (isTouchDevice && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: title ?? SITE.name, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      toast.success('링크가 복사되었습니다.')
    } catch {
      toast.error('링크를 복사하지 못했습니다.')
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleShare}
      className="min-h-11 gap-1.5 rounded-lg border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:border-input hover:bg-muted sm:h-10 sm:min-h-0"
    >
      <Share2 aria-hidden="true" className="size-4" />
      {label}
    </Button>
  )
}
