import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { first, getArticleConnections, getIssueById, getLatestPatchAnalysis, getPatchTimeline, getRelatedIssues, type RawSearchParams } from '@/lib/issues'
import { ISSUE_TYPE_LABEL, type Issue } from '@/lib/types'
import { formatDate, formatDateTime } from '@/lib/site'
import { IssueImage } from '@/components/issue/issue-image'
import { SampleBadge } from '@/components/issue/issue-meta'
import { IssueCardGrid } from '@/components/issue/issue-card'
import { PatchAnalysisSection } from '@/components/issue/patch-analysis'
import { CommentsSection } from '@/components/issue/comments-section'
import { SectionHeader } from '@/components/section-header'
import { ShareButton } from '@/components/share-button'
import { BackToListButton } from '@/components/states/action-buttons'
import { buttonVariants } from '@/components/ui/button'
import { detailHref, listHref, safeListHref } from '@/lib/list-url'
import { getIssueFallbackImage } from '@/lib/issue-images'
import { SITE } from '@/lib/site'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }

const CONTEXT_LABELS = {
  facts: '확인된 사실',
  allegations: '제기된 의혹',
  response: '공식 입장',
  followUp: '후속 조치',
} as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const issue = await getIssueById((await params).id)
  if (!issue) return { title: '정보를 찾을 수 없습니다' }
  const url = new URL(detailHref(issue.id), SITE.origin)
  return {
    title: issue.title,
    description: issue.summary,
    alternates: issue.isDemo ? undefined : { canonical: url },
    openGraph: { type: 'article', title: issue.title, description: issue.summary, url, siteName: SITE.name },
    twitter: { card: 'summary_large_image', title: issue.title, description: issue.summary },
  }
}

export default async function IssueDetailPage({ params, searchParams }: Props) {
  const { id } = await params
  const issue = await getIssueById(id)
  if (!issue) notFound()

  const [related, timeline, connections, latestAnalysis] = await Promise.all([
    getRelatedIssues(issue), getPatchTimeline(issue), getArticleConnections(issue), getLatestPatchAnalysis(issue),
  ])
  const from = safeListHref(first((await searchParams).from))
  const fallback = issue.scope === 'platform_wide'
    ? listHref('/news', { company: issue.companyIds[0] })
    : listHref(issue.type === 'update' ? '/updates' : '/news')
  const backHref = from ?? fallback
  const displayName = issue.gameName ?? issue.companyName ?? '게임 산업'
  const highlights = issue.article ? issue.details : undefined
  const articleSections = issue.article?.sections ?? [{ paragraphs: issue.details ?? [] }]

  return (
    <div className="flex flex-col gap-10">
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <div>
          <BackToListButton href={backHref} />
        </div>

        <header className="flex flex-col gap-3 rounded-xl border border-t-[3px] border-t-foreground bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
          <p className="flex flex-wrap items-center gap-1.5 text-meta text-muted-foreground">
            <span className="inline-flex h-[22px] items-center rounded-md bg-muted px-2 text-[11px] font-bold text-foreground">
              {displayName}
            </span>
            <span className="inline-flex h-[22px] items-center rounded-md bg-muted px-2 text-[11px] font-semibold text-muted-foreground">
              {ISSUE_TYPE_LABEL[issue.type]}
            </span>
            <span className="inline-flex h-[22px] items-center rounded-md bg-accent px-2 text-[11px] font-bold text-secondary-foreground">
              {issue.category}
            </span>
            {issue.patchAnalysis && (
              <span
                className={`inline-flex h-[22px] shrink-0 items-center rounded-md px-2 text-[11px] font-bold tabular-nums ${
                  issue.currentPatchVersion && issue.patchAnalysis.version !== issue.currentPatchVersion
                    ? 'bg-warning-soft text-warning'
                    : 'bg-positive-soft text-positive'
                }`}
              >
                {issue.currentPatchVersion && issue.patchAnalysis.version !== issue.currentPatchVersion
                  ? `이전 패치 ${issue.patchAnalysis.version}`
                  : `패치 분석 ${issue.patchAnalysis.version}`}
              </span>
            )}
            {issue.isDemo && <SampleBadge className="ml-1" />}
          </p>
          <h1 className="text-article-title font-extrabold tracking-tight text-balance">{issue.title}</h1>
          {issue.article && <p className="text-lg leading-relaxed text-foreground">{issue.article.lead}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <p className="flex flex-wrap items-center gap-1.5 text-meta text-muted-foreground">
              <time dateTime={issue.publishedAt}>
                {issue.publishedAt.includes('T') ? formatDateTime(issue.publishedAt) : formatDate(issue.publishedAt)}
              </time>
              {issue.article?.editedAt && (
                <span>· 수정 <time dateTime={issue.article.editedAt}>{formatDate(issue.article.editedAt)}</time></span>
              )}
              <span aria-hidden="true">·</span>
              <span>
                출처 <strong className="font-semibold text-foreground">{issue.source}</strong>
              </span>
            </p>
            <ShareButton label="정보 공유" path={detailHref(issue.id)} title={issue.title} />
          </div>
        </header>

        {(issue.image || !issue.article) && <IssueImage
          src={issue.image}
          fallbackSrc={getIssueFallbackImage(issue)}
          alt={`${displayName} 대표 이미지`}
          fallbackLabel={displayName}
          sizes="(min-width: 768px) 768px, 100vw"
          priority
          showFallbackCaption
        />}

        <div className="min-w-0 divide-y rounded-xl border bg-card shadow-[var(--shadow-card)]">
          <section aria-labelledby="details-heading" className="p-5 sm:p-6">
            <h2 id="details-heading" className="mb-3 text-[1.0625rem] font-extrabold tracking-tight">주요 내용</h2>
            {highlights?.length ? (
              <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed marker:text-muted-foreground">
                {highlights.map((line) => <li key={line}>{line}</li>)}
              </ul>
            ) : <p className="leading-relaxed">{issue.summary}</p>}
          </section>
          <section aria-labelledby="article-body-heading" className="p-5 sm:p-6">
            <h2 id="article-body-heading" className="mb-3 text-[1.0625rem] font-extrabold tracking-tight">기사 본문</h2>
            <div className="space-y-6 leading-[1.85] [overflow-wrap:anywhere]">
              {articleSections.map((section, index) => (
                <div key={index} className="space-y-3">
                  {section.heading && <h3 className="text-base font-extrabold">{section.heading}</h3>}
                  {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              ))}
            </div>
          </section>
        </div>

        {issue.schedule && <ArticleSchedule schedule={issue.schedule} />}

        {issue.context && (
          <section aria-labelledby="context-heading" className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h2 id="context-heading" className="mb-3 text-[1.0625rem] font-extrabold tracking-tight">확인 상황</h2>
            <dl className="space-y-3">
              {Object.entries(issue.context).map(([key, description]) => (
                <div key={key}>
                  <dt className="font-semibold">{CONTEXT_LABELS[key as keyof typeof CONTEXT_LABELS]}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{description}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {((issue.updateCategory === 'patch' && issue.patchVerification) || issue.patchAnalysis) && (
          <section id="patch-status-heading" aria-labelledby="patch-status-title" className="scroll-mt-4 rounded-xl border border-primary/40 bg-card p-5 shadow-[var(--shadow-card)]">
            <h2 id="patch-status-title" className="font-extrabold">패치 버전과 검토 상태</h2>
            <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">이 기사 기준</dt>
                <dd className="mt-1 font-bold tabular-nums">{issue.patchAnalysis?.version ?? '패치 공지'}</dd>
                {issue.patchAnalysis && <dd className="mt-1 text-xs text-muted-foreground">검토 <time dateTime={issue.patchAnalysis.reviewedAt}>{formatDate(issue.patchAnalysis.reviewedAt)}</time></dd>}
              </div>
              <div>
                <dt className="text-muted-foreground">공식 적용 버전</dt>
                <dd className="mt-1 font-bold tabular-nums">{issue.patchVerification ? issue.currentPatchVersion : '확인 중'}</dd>
                {issue.patchVerification && (
                  <dd className="mt-1 text-xs text-muted-foreground">
                    {issue.patchVerification.scope} · <a href={issue.patchVerification.sourceUrl} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                      <time dateTime={issue.patchVerification.checkedAt}>{formatDate(issue.patchVerification.checkedAt)}</time> 확인
                    </a>
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-muted-foreground">최신 공개 분석</dt>
                <dd className="mt-1 font-bold tabular-nums">
                  {latestAnalysis && latestAnalysis.id !== issue.id ? (
                    <Link href={detailHref(latestAnalysis.id, from)} className="text-secondary-foreground underline underline-offset-2">
                      {latestAnalysis.version} 분석 보기
                    </Link>
                  ) : latestAnalysis?.version ?? '검토 중'}
                </dd>
                {latestAnalysis && issue.patchVerification && latestAnalysis.version !== issue.currentPatchVersion && (
                  <dd className="mt-1 text-xs font-semibold text-warning">현재 적용 버전 분석 검토 중</dd>
                )}
              </div>
            </dl>
            {!!issue.patchAnalysis?.comparison?.length && (
              <a href="#patch-comparison-heading" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-secondary-foreground underline underline-offset-4">전후 수치 보기</a>
            )}
          </section>
        )}

        {issue.patchAnalysis && (
          <PatchAnalysisSection analysis={issue.patchAnalysis} currentVersion={issue.currentPatchVersion} />
        )}

        {timeline.length > 0 && (
          <nav aria-labelledby="patch-timeline-heading" className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
            <h2 id="patch-timeline-heading" className="font-extrabold">패치 타임라인</h2>
            <ol className="mt-2 flex flex-wrap gap-2">
              {timeline.map((patch) => (
                <li key={patch.id}>
                  {patch.id === issue.id ? (
                    <span aria-current="page" className="inline-flex min-h-11 items-center rounded-lg bg-muted px-3 text-sm font-bold">
                      {patch.version} {patch.isCurrent ? '· 현재 적용' : '· 읽는 중'}
                    </span>
                  ) : (
                    <Link href={detailHref(patch.id, from)} className={buttonVariants({ variant: 'outline', className: 'min-h-11 px-3' })}>
                      {patch.version}{patch.id === latestAnalysis?.id && ' · 최신 분석'}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <section
          aria-labelledby="source-heading"
          className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-0.5">
              <h2 id="source-heading" className="text-base font-bold tracking-tight">
                원본 출처
              </h2>
              <p className="text-sm text-muted-foreground">{issue.source}</p>
              {issue.sourceSection && <p id="source-section-note" className="text-sm text-muted-foreground">{issue.sourceSection}</p>}
            </div>
            {issue.sourceUrl && (
              <a
                href={issue.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-describedby={issue.sourceSection ? 'source-section-note' : undefined}
                className={buttonVariants({ className: 'h-10 shrink-0 gap-1.5 px-4' })}
              >
                원문 확인하기
                <ExternalLink aria-hidden="true" />
                <span className="sr-only">(새 탭에서 열림)</span>
              </a>
            )}
          </div>
          {issue.additionalSources && issue.additionalSources.length > 0 && (
            <ul className="space-y-2 border-t pt-3 text-sm">
              {issue.additionalSources.map(({ label, url }) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline">
                    {label}
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="sr-only">(새 탭에서 열림)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        {connections.length > 0 && (
          <section aria-labelledby="article-connections-heading" className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
            <h2 id="article-connections-heading" className="font-extrabold">이전·후속 기사</h2>
            <ul className="mt-2 divide-y">
              {connections.map((item) => (
                <li key={item.id}>
                  <Link href={detailHref(item.id, from)} className="flex min-h-11 flex-col justify-center gap-1 py-2 text-sm hover:underline">
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.label} · <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
                    </span>
                    <span className="font-semibold">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!issue.isDemo && <CommentsSection key={issue.id} issueId={issue.id} />}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <SectionHeader id="related-heading" title="관련 정보" />
          <IssueCardGrid issues={related} showType from={backHref} />
        </section>
      )}
    </div>
  )
}

function ArticleSchedule({ schedule }: { schedule: NonNullable<Issue['schedule']> }) {
  const now = Date.now()
  const status = now >= Date.parse(schedule.endsAt) ? '종료'
    : now < Date.parse(schedule.startsAt) ? '시작 예정' : '진행 중'

  return (
    <section aria-labelledby="article-schedule-heading" className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="article-schedule-heading" className="font-extrabold">{schedule.label ?? '일정'}</h2>
        <span className="rounded-md bg-accent px-2 py-1 text-xs font-semibold text-secondary-foreground">{status}</span>
      </div>
      <dl className="mt-3 grid gap-3 text-sm tabular-nums sm:grid-cols-2">
        <div><dt className="text-muted-foreground">시작 (한국 시간)</dt><dd><time dateTime={schedule.startsAt}>{formatDateTime(schedule.startsAt)}</time></dd></div>
        <div><dt className="text-muted-foreground">종료 (한국 시간)</dt><dd><time dateTime={schedule.endsAt}>{formatDateTime(schedule.endsAt)}</time></dd></div>
      </dl>
    </section>
  )
}
