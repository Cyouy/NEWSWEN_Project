import { notFound } from 'next/navigation'
import { getIssueById } from '@/lib/issues'
import { createShareImage, shareImageSize } from '@/lib/share-image'
import { SITE } from '@/lib/site'

export const size = shareImageSize
export const contentType = 'image/png'

type Props = { params: Promise<{ id: string }> }

export async function generateImageMetadata({ params }: Props) {
  const { id } = await params
  const issue = await getIssueById(id)
  return issue && !issue.isDemo
    ? [{ id, alt: `${issue.title} | ${SITE.name}`, size, contentType }]
    : []
}

export default async function Image({ params }: Props) {
  const { id } = await params
  const issue = await getIssueById(id)
  if (!issue || issue.isDemo) notFound()

  const note = issue.patchAnalysis
    ? `패치 ${issue.patchAnalysis.version} · ${issue.source}`
    : `출처 ${issue.source}`
  return createShareImage(issue.title, note)
}
