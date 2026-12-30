import { createShareImage, shareImageSize } from '@/lib/share-image'
import { SITE } from '@/lib/site'

export const alt = 'NEWSWEN · 이번 패치, 무엇이 달라졌나'
export const size = shareImageSize
export const contentType = 'image/png'

export default function Image() {
  return createShareImage(SITE.homeTitle)
}
