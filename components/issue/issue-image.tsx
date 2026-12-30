'use client'

import Image from 'next/image'
import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface IssueImageProps {
  src: string | null
  fallbackSrc: string
  alt: string
  fallbackLabel?: string
  sizes: string
  priority?: boolean
  className?: string
  showFallbackCaption?: boolean
}

/** 등록 이미지, 분류 이미지, 텍스트 대체 영역 순으로 표시합니다. */
export function IssueImage({ src, fallbackSrc, alt, fallbackLabel, sizes, priority, className, showFallbackCaption }: IssueImageProps) {
  const [failedSources, setFailedSources] = useState<string[]>([])
  const imageSrc = [src, fallbackSrc].find((candidate) => candidate && !failedSources.includes(candidate))
  const visual = (
    <div className={cn('relative aspect-video w-full overflow-hidden bg-muted', className)}>
      {imageSrc ? (
        <Image
          key={imageSrc}
          src={imageSrc}
          alt={imageSrc === src ? alt : ''}
          fill
          sizes={sizes}
          preload={priority}
          onError={() => setFailedSources((previous) => [...previous, imageSrc])}
          className="object-cover"
        />
      ) : (
        <div
          className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground"
          role={alt ? 'img' : undefined}
          aria-label={alt ? `${fallbackLabel ?? '대표'} 이미지 없음` : undefined}
          aria-hidden={!alt || undefined}
        >
          <ImageOff aria-hidden="true" className="size-5" />
          <span className="max-w-full truncate px-2 text-xs">{fallbackLabel ?? '이미지 없음'}</span>
        </div>
      )}
    </div>
  )
  if (!showFallbackCaption) return visual

  return (
    <figure className="overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)]">
      {visual}
      {imageSrc === fallbackSrc && (
        <figcaption className="border-t px-4 py-2.5 text-xs text-muted-foreground">
          분류용 편집 이미지 · 실제 게임 스크린샷이나 공식 키 아트가 아닙니다.
        </figcaption>
      )}
    </figure>
  )
}
