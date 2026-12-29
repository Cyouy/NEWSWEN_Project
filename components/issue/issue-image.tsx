import Image from 'next/image'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IssueImageProps {
  src: string | null
  alt: string
  sizes: string
  priority?: boolean
  className?: string
}

/** 16:9 비율을 유지하는 대표 이미지. 이미지가 없으면 같은 크기의 대체 이미지를 표시합니다. */
export function IssueImage({ src, alt, sizes, priority, className }: IssueImageProps) {
  return (
    <div className={cn('relative aspect-video w-full overflow-hidden bg-muted', className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
          <ImageOff aria-hidden="true" className="size-5" />
          <span className="text-xs">이미지 없음</span>
        </div>
      )}
    </div>
  )
}
