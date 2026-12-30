import type { Issue } from '@/lib/types'
import { ISSUE_TYPE_LABEL } from '@/lib/types'
import { cn } from '@/lib/utils'

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] shrink-0 items-center rounded-md bg-muted px-1.5 text-[11px] font-bold text-muted-foreground',
        className,
      )}
    >
      예시
    </span>
  )
}

/** 게임명 / (정보 유형) / 분류 */
export function IssueCategoryLine({ issue, showType = false }: { issue: Issue; showType?: boolean }) {
  const isOutdated =
    Boolean(issue.patchAnalysis && issue.currentPatchVersion && issue.patchAnalysis.version !== issue.currentPatchVersion)

  return (
    <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-meta text-muted-foreground">
      <span className="inline-flex h-[22px] max-w-full items-center truncate rounded-md bg-muted px-2 text-[11px] font-bold text-foreground">
        {issue.gameName ?? issue.companyName ?? '게임 산업'}
      </span>
      {showType && (
        <span className="inline-flex h-[22px] shrink-0 items-center rounded-md bg-muted px-2 text-[11px] font-semibold text-muted-foreground">
          {ISSUE_TYPE_LABEL[issue.type]}
        </span>
      )}
      <span className="inline-flex h-[22px] max-w-full items-center truncate rounded-md bg-accent px-2 text-[11px] font-bold text-secondary-foreground">
        {issue.category}
      </span>
      {issue.patchAnalysis && (
        <span
          className={cn(
            'inline-flex h-[22px] shrink-0 items-center rounded-md px-2 text-[11px] font-bold tabular-nums',
            isOutdated
              ? 'bg-warning-soft text-warning'
              : 'bg-positive-soft text-positive',
          )}
        >
          {isOutdated ? `이전 패치 ${issue.patchAnalysis.version}` : `패치 분석 ${issue.patchAnalysis.version}`}
        </span>
      )}
      {!!issue.patchAnalysis?.comparison?.length && !issue.isDemo && (
        <span className="inline-flex h-[22px] shrink-0 items-center rounded-md bg-accent px-2 text-[11px] font-bold text-secondary-foreground">
          전후 비교
        </span>
      )}
      {issue.isDemo && <SampleBadge className="ml-auto" />}
    </p>
  )
}
