import Link from 'next/link'
import type { Issue } from '@/lib/types'
import { formatDate } from '@/lib/site'
import { detailHref } from '@/lib/list-url'
import { getIssueFallbackImage } from '@/lib/issue-images'
import { IssueImage } from './issue-image'
import { IssueCategoryLine } from './issue-meta'

interface IssueCardProps {
  issue: Issue
  showType?: boolean
  priority?: boolean
  from?: string
}

export function IssueCard({ issue, showType, priority, from }: IssueCardProps) {
  return (
    <Link
      href={detailHref(issue.id, from)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)] transition-all duration-150 hover:border-input hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <IssueImage
        src={issue.image}
        fallbackSrc={getIssueFallbackImage(issue)}
        alt=""
        fallbackLabel={issue.gameName ?? issue.companyName ?? '게임 산업'}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        priority={priority}
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <IssueCategoryLine issue={issue} showType={showType} />
        <h3 className="line-clamp-2 min-h-[2lh] text-base leading-snug font-bold tracking-tight text-balance group-hover:text-secondary-foreground sm:text-[17px]">
          {issue.title}
        </h3>
        <p className="line-clamp-2 min-h-[2lh] text-sm leading-relaxed text-pretty text-muted-foreground">
          {issue.summary}
        </p>
        <p className="mt-auto flex min-w-0 items-center gap-1.5 pt-1 text-meta text-muted-foreground">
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

/** C 화면 구성(대표 1건 + 보조 2건)을 B 톤·형태(rounded-xl, KDS 인디고, 소프트 섀도)로 구현 */
export function FeaturedIssueGrid({
  issues,
  showType,
  from,
}: {
  issues: Issue[]
  showType?: boolean
  from?: string
}) {
  if (issues.length === 0) return null
  if (issues.length === 1) {
    return (
      <div className="grid grid-cols-1 gap-4">
        <IssueCard issue={issues[0]} showType={showType} priority from={from} />
      </div>
    )
  }

  const [lead, ...secondary] = issues

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] md:gap-5">
      <Link
        href={detailHref(lead.id, from)}
        className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)] transition-all duration-150 hover:border-input hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <IssueImage
          src={lead.image}
          fallbackSrc={getIssueFallbackImage(lead)}
          alt=""
          fallbackLabel={lead.gameName ?? lead.companyName ?? '게임 산업'}
          sizes="(min-width: 768px) 660px, 100vw"
          priority
        />
        <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-6">
          <IssueCategoryLine issue={lead} showType={showType} />
          <h3 className="text-xl leading-snug font-extrabold tracking-tight text-balance group-hover:text-secondary-foreground sm:text-2xl">
            {lead.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">
            {lead.summary}
          </p>
          <p className="mt-auto flex min-w-0 items-center gap-1.5 pt-2 text-meta text-muted-foreground">
            <time dateTime={lead.publishedAt} className="shrink-0">
              {formatDate(lead.publishedAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span className="truncate">{lead.source}</span>
          </p>
        </div>
      </Link>

      <ul className="grid grid-cols-1 gap-4">
        {secondary.map((issue) => (
          <li key={issue.id} className="h-full">
            <Link
              href={detailHref(issue.id, from)}
              className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)] transition-all duration-150 hover:border-input hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <div className="md:hidden">
                <IssueImage
                  src={issue.image}
                  fallbackSrc={getIssueFallbackImage(issue)}
                  alt=""
                  fallbackLabel={issue.gameName ?? issue.companyName ?? '게임 산업'}
                  sizes="100vw"
                  priority
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
                <IssueCategoryLine issue={issue} showType={showType} />
                <h3 className="line-clamp-2 text-base leading-snug font-bold tracking-tight text-balance group-hover:text-secondary-foreground md:text-[19px]">
                  {issue.title}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-pretty text-muted-foreground md:line-clamp-3">
                  {issue.summary}
                </p>
                <p className="mt-auto flex min-w-0 items-center gap-1.5 pt-1 text-meta text-muted-foreground">
                  <time dateTime={issue.publishedAt} className="shrink-0">
                    {formatDate(issue.publishedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{issue.source}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function IssueCardGrid({
  issues,
  showType,
  from,
}: {
  issues: Issue[]
  showType?: boolean
  from?: string
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {issues.map((issue, index) => (
        <li key={issue.id}>
          <IssueCard issue={issue} showType={showType} priority={index < 3} from={from} />
        </li>
      ))}
    </ul>
  )
}
