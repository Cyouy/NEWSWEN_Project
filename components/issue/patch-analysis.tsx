import { formatDate } from '@/lib/site'
import type { PatchAnalysis } from '@/lib/types'

export function PatchAnalysisSection({
  analysis,
  currentVersion,
}: {
  analysis: PatchAnalysis
  currentVersion?: string
}) {
  const isOutdated = Boolean(currentVersion && analysis.version !== currentVersion)

  return (
    <section
      aria-labelledby="patch-analysis-heading"
      className="overflow-hidden rounded-xl border border-primary/40 bg-card shadow-[var(--shadow-card)]"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-accent px-5 py-4">
        <h2 id="patch-analysis-heading" className="text-[1.0625rem] font-extrabold tracking-tight text-secondary-foreground tabular-nums">
          패치 분석 · {analysis.version}
        </h2>
        <span
          className={`inline-flex h-[22px] items-center rounded-md px-2 text-[11px] font-bold tabular-nums ${
            isOutdated
              ? 'bg-warning-soft text-warning'
              : 'bg-positive-soft text-positive'
          }`}
        >
          {isOutdated
            ? `이전 패치 기준 (현재 ${currentVersion})`
            : analysis.evidence === 'confirmed'
              ? '자료 확인 완료'
              : '공식 변경점 기반 예상'}
        </span>
      </header>

      {isOutdated && (
        <div className="px-5 pt-4">
          <p className="rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-sm leading-relaxed text-warning">
            <strong className="font-bold">이전 패치 안내:</strong> 이후 버전({currentVersion})이 적용되었습니다. 아래 구성은{' '}
            <strong className="font-bold">{analysis.version}</strong> 기준입니다.
          </p>
        </div>
      )}

      <dl className="grid grid-cols-1 gap-3 border-b bg-muted/60 px-5 py-3.5 text-[13px] sm:grid-cols-3">
        <div>
          <dt className="mb-0.5 text-[11px] font-bold text-muted-foreground">분석 기준 버전</dt>
          <dd className="font-bold text-foreground tabular-nums">{analysis.version}</dd>
        </div>
        <div>
          <dt className="mb-0.5 text-[11px] font-bold text-muted-foreground">적용 모드</dt>
          <dd className="font-bold text-foreground">{analysis.mode}</dd>
        </div>
        <div>
          <dt className="mb-0.5 text-[11px] font-bold text-muted-foreground">적용일 / 검토일</dt>
          <dd className="font-bold text-foreground tabular-nums">
            {analysis.rollout?.length ? `적용 ${formatDate(analysis.rollout[0].date)} · ` : ''}
            검토 <time dateTime={analysis.reviewedAt}>{formatDate(analysis.reviewedAt)}</time>
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-5 p-5">
        <div>
          <h3 className="mb-2 text-[15px] font-extrabold text-foreground">1. 공식 변경점 요약</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/85 marker:text-muted-foreground">
            {analysis.changes.map((change) => <li key={change}>{change}</li>)}
          </ul>
        </div>

        {!!analysis.comparison?.length && (
          <div>
            <h3 id="patch-comparison-heading" className="mb-2 text-[15px] font-extrabold">변경 전후 비교</h3>
            <table aria-labelledby="patch-comparison-heading" className="w-full table-fixed border-collapse text-left text-sm tabular-nums [overflow-wrap:anywhere]">
              <thead className="bg-muted">
                <tr><th scope="col" className="p-2">항목</th><th scope="col" className="p-2">변경 전</th><th scope="col" className="p-2">변경 후</th></tr>
              </thead>
              <tbody className="divide-y">
                {analysis.comparison.map(({ subject, before, after }) => (
                  <tr key={subject}>
                    <th scope="row" className="p-2 font-medium">{subject}</th>
                    <td className="p-2">{before}</td>
                    <td className="p-2">{after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h3 className="mb-2.5 text-[15px] font-extrabold text-foreground">
            2. {analysis.evidence === 'confirmed' ? '후속 확인' : '예상 영향과 선택 조건'}
          </h3>
          {analysis.recommendations.length > 0 ? (
            <ul className="space-y-3">
              {analysis.recommendations.map((recommendation) => (
                <li key={recommendation.name} className="rounded-lg border border-primary/25 bg-accent p-4">
                  <h4 className="text-base font-extrabold text-secondary-foreground">{recommendation.name}</h4>
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="핵심 요소">
                    {recommendation.core.map((unit) => (
                      <li
                        key={unit}
                        className="rounded-full border bg-card px-2.5 py-0.5 text-xs font-semibold text-foreground"
                      >
                        {unit}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                    <strong className="mr-1.5 font-bold text-secondary-foreground">근거</strong>
                    {recommendation.reason}
                  </p>
                  <p className="mt-2 border-t border-primary/20 pt-2 text-sm leading-relaxed text-foreground/90">
                    <strong className="mr-1.5 font-bold text-secondary-foreground">선택 조건</strong>
                    {recommendation.condition}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">추천 구성을 제시할 근거가 아직 부족합니다.</p>
          )}
        </div>

        {analysis.cautions && analysis.cautions.length > 0 && (
          <div>
            <h3 className="mb-2 text-[15px] font-extrabold text-foreground">3. 주의할 구성</h3>
            <div className="rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm leading-relaxed text-warning">
              <ul className="list-disc space-y-1 pl-4">
                {analysis.cautions.map((caution) => <li key={caution}>{caution}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
