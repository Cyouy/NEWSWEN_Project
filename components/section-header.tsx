import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface SectionHeaderProps {
  id: string
  title: string
  moreHref?: string
  featured?: boolean
}

export function SectionHeader({ id, title, moreHref, featured }: SectionHeaderProps) {
  return (
    <div
      className={`mb-4 flex min-h-12 items-end justify-between gap-4 border-t-2 pt-2 ${
        featured ? 'border-foreground' : 'border-section-rule'
      }`}
    >
      <h2 id={id} className="pb-1 text-section-title font-extrabold tracking-tight text-foreground">
        {title}
      </h2>
      {moreHref && (
        <Link
          href={moreHref}
          className="-mr-2 flex min-h-11 shrink-0 items-center gap-0.5 rounded-md px-2 text-sm font-semibold text-secondary-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-10 sm:min-h-0"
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
    <div className="mb-5 flex flex-col gap-3 border-b border-section-rule pb-4">
      {title && <h1 className="text-page-title font-extrabold tracking-tight text-foreground">{title}</h1>}
      {children}
      {count && (
        <p className="text-meta font-medium text-muted-foreground tabular-nums" aria-live="polite">
          {count}
        </p>
      )}
    </div>
  )
}
