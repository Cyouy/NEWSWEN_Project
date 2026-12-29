import Link from 'next/link'
import type { Issue } from '@/lib/types'
import { formatDate } from '@/lib/site'
import { IssueImage } from './issue-image'
import { IssueCategoryLine } from './issue-meta'

function IssueHeadline({ issue, showType }: { issue: Issue; showType?: boolean }) {
  return (
    <Link
      href={`/issues/${issue.id}`}
      className="group flex gap-3 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-4"
    >
      <IssueImage
        src={issue.image}
        alt=""
        sizes="(min-width: 640px) 176px, 112px"
        className="w-28 shrink-0 rounded-md sm:w-44"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <IssueCategoryLine issue={issue} showType={showType} />
        <h3 className="line-clamp-2 text-base leading-snug font-bold text-pretty group-hover:text-primary sm:text-[17px]">
          {issue.title}
        </h3>
        <p className="line-clamp-1 text-sm leading-relaxed text-muted-foreground sm:line-clamp-2">
          {issue.summary}
        </p>
        <p className="flex min-w-0 gap-1.5 text-[13px] text-muted-foreground">
          <span className="truncate">{issue.source}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={issue.publishedAt} className="shrink-0">
            {formatDate(issue.publishedAt)}
          </time>
        </p>
      </div>
    </Link>
  )
}

/** 작은 이미지 + 제목 중심의 헤드라인 목록 (뉴스, 검색 결과 공용) */
export function IssueHeadlineList({ issues, showType }: { issues: Issue[]; showType?: boolean }) {
  return (
    <ul className="divide-y rounded-lg border bg-card px-4">
      {issues.map((issue) => (
        <li key={issue.id}>
          <IssueHeadline issue={issue} showType={showType} />
        </li>
      ))}
    </ul>
  )
}
