import type { Issue } from '@/lib/types'
import { ISSUE_TYPE_LABEL } from '@/lib/types'
import { cn } from '@/lib/utils'

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded border border-border bg-card px-1.5 text-[11px] leading-5 font-medium text-muted-foreground',
        className,
      )}
    >
      예시
    </span>
  )
}

/** 게임명 / (정보 유형) / 분류 */
export function IssueCategoryLine({ issue, showType = false }: { issue: Issue; showType?: boolean }) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
      <span className="truncate font-semibold text-primary">{issue.gameName ?? '게임 산업'}</span>
      {showType && (
        <>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{ISSUE_TYPE_LABEL[issue.type]}</span>
        </>
      )}
      <span aria-hidden="true">·</span>
      <span className="truncate">{issue.category}</span>
      <SampleBadge className="ml-auto" />
    </p>
  )
}
