import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { getIssueById, getRelatedIssues } from '@/lib/issues'
import { ISSUE_TYPE_LABEL } from '@/lib/types'
import { formatDateTime } from '@/lib/site'
import { IssueImage } from '@/components/issue/issue-image'
import { SampleBadge } from '@/components/issue/issue-meta'
import { IssueCardGrid } from '@/components/issue/issue-card'
import { SectionHeader } from '@/components/section-header'
import { ShareButton } from '@/components/share-button'
import { BackToListButton } from '@/components/states/action-buttons'
import { buttonVariants } from '@/components/ui/button'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const issue = await getIssueById((await params).id)
  return issue
    ? { title: issue.title, description: issue.summary }
    : { title: '정보를 찾을 수 없습니다' }
}

export default async function IssueDetailPage({ params }: Props) {
  const { id } = await params
  const issue = await getIssueById(id)
  if (!issue) notFound()

  const related = await getRelatedIssues(issue)

  return (
    <div className="flex flex-col gap-10">
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <div>
          <BackToListButton />
        </div>

        <header className="flex flex-col gap-3">
          <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <span className="font-semibold text-primary">{issue.gameName ?? '게임 산업'}</span>
            <span aria-hidden="true">/</span>
            <span>{ISSUE_TYPE_LABEL[issue.type]}</span>
            <span aria-hidden="true">/</span>
            <span>{issue.category}</span>
            <SampleBadge className="ml-1" />
          </p>
          <h1 className="text-2xl leading-snug font-bold text-balance sm:text-[28px]">{issue.title}</h1>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <p className="flex flex-wrap gap-1.5 text-sm text-muted-foreground">
              <time dateTime={issue.publishedAt}>{formatDateTime(issue.publishedAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{issue.source}</span>
            </p>
            <ShareButton label="정보 공유" path={`/issues/${issue.id}`} title={issue.title} />
          </div>
        </header>

        <IssueImage
          src={issue.image}
          alt={`${issue.gameName ?? '게임 산업'} 대표 이미지`}
          sizes="(min-width: 768px) 768px, 100vw"
          priority
          className="rounded-lg border"
        />

        <section aria-labelledby="summary-heading" className="rounded-lg bg-secondary p-4">
          <h2 id="summary-heading" className="mb-1 text-sm font-bold text-secondary-foreground">
            핵심 요약
          </h2>
          <p className="leading-relaxed">{issue.summary}</p>
        </section>

        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-2 text-lg font-bold">
            주요 내용
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed marker:text-muted-foreground">
            {issue.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="source-heading"
          className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-0.5">
            <h2 id="source-heading" className="text-sm font-bold">
              원본 출처
            </h2>
            <p className="text-sm text-muted-foreground">{issue.source}</p>
          </div>
          <a
            href={issue.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ className: 'h-10 gap-1.5 px-4' })}
          >
            원문 확인하기
            <ExternalLink aria-hidden="true" />
            <span className="sr-only">(새 탭에서 열림)</span>
          </a>
        </section>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t pt-6">
          <SectionHeader id="related-heading" title="관련 정보" />
          <IssueCardGrid issues={related} showType />
        </section>
      )}
    </div>
  )
}
