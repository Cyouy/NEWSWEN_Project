import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface SectionHeaderProps {
  id: string
  title: string
  moreHref?: string
}

export function SectionHeader({ id, title, moreHref }: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      {moreHref && (
        <Link
          href={moreHref}
          className="-mr-2 flex h-10 items-center gap-0.5 rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          전체 보기
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </div>
  )
}

/** 목록 화면 상단 제목 + 필터 + 건수 영역 */
export function ListToolbar({
  title,
  count,
  children,
}: {
  title?: string
  count?: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      {title && <h1 className="text-xl font-bold">{title}</h1>}
      {children}
      {count && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {count}
        </p>
      )}
    </div>
  )
}
