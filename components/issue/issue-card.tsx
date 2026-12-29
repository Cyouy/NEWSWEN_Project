import Link from 'next/link'
import type { Issue } from '@/lib/types'
import { formatDate } from '@/lib/site'
import { IssueImage } from './issue-image'
import { IssueCategoryLine } from './issue-meta'

interface IssueCardProps {
  issue: Issue
  showType?: boolean
  priority?: boolean
}

export function IssueCard({ issue, showType, priority }: IssueCardProps) {
  return (
    <Link
      href={`/issues/${issue.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <IssueImage
        src={issue.image}
        alt=""
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        priority={priority}
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <IssueCategoryLine issue={issue} showType={showType} />
        <h3 className="line-clamp-2 min-h-[2lh] text-base leading-snug font-bold text-balance group-hover:text-primary">
          {issue.title}
        </h3>
        <p className="line-clamp-2 min-h-[2lh] text-sm leading-relaxed text-muted-foreground">
          {issue.summary}
        </p>
        <p className="mt-auto flex min-w-0 gap-1.5 pt-1 text-[13px] text-muted-foreground">
          <time dateTime={issue.publishedAt} className="shrink-0">
            {formatDate(issue.publishedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span className="truncate">{issue.source}</span>
        </p>
      </div>
    </Link>
  )
}

export function IssueCardGrid({
  issues,
  showType,
}: {
  issues: Issue[]
  showType?: boolean
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {issues.map((issue, index) => (
        <li key={issue.id}>
          <IssueCard issue={issue} showType={showType} priority={index < 3} />
        </li>
      ))}
    </ul>
  )
}
