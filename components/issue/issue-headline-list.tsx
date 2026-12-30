import Link from 'next/link'
import type { Issue } from '@/lib/types'
import { formatDate } from '@/lib/site'
import { detailHref } from '@/lib/list-url'
import { getIssueFallbackImage } from '@/lib/issue-images'
import { IssueImage } from './issue-image'
import { IssueCategoryLine } from './issue-meta'

function IssueHeadline({ issue, showType, from }: { issue: Issue; showType?: boolean; from?: string }) {
  return (
    <Link
      href={detailHref(issue.id, from)}
      className="group flex gap-3 px-3.5 py-4 transition-colors hover:bg-accent/45 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:gap-4 sm:px-4"
    >
      <IssueImage
        src={issue.image}
        fallbackSrc={getIssueFallbackImage(issue)}
        alt=""
        fallbackLabel={issue.gameName ?? issue.companyName ?? '게임 산업'}
        sizes="(min-width: 640px) 176px, 112px"
        className="w-28 shrink-0 self-start rounded-lg sm:w-44"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <IssueCategoryLine issue={issue} showType={showType} />
        <h3 className="line-clamp-2 text-[15px] leading-snug font-bold tracking-tight text-pretty group-hover:text-secondary-foreground sm:text-[17px]">
          {issue.title}
        </h3>
        <p className="hidden text-sm leading-relaxed text-pretty text-muted-foreground sm:line-clamp-2">
          {issue.summary}
        </p>
        <p className="flex min-w-0 items-center gap-1.5 pt-0.5 text-meta text-muted-foreground">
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

/** 작은 이미지 + 제목 중심의 헤드라인 목록 (뉴스, 검색 결과 공용) */
export function IssueHeadlineList({ issues, showType, from }: { issues: Issue[]; showType?: boolean; from?: string }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)]">
      {issues.map((issue) => (
        <li key={issue.id}>
          <IssueHeadline issue={issue} showType={showType} from={from} />
        </li>
      ))}
    </ul>
  )
}
