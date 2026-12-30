import type { Issue, NewsCategory } from './types'

const CATEGORY_IMAGES: Record<NewsCategory, string> = {
  release: '/images/editorial/release.webp',
  game: '/images/editorial/game.webp',
  company: '/images/editorial/company.webp',
  industry: '/images/editorial/industry.webp',
}

export function getIssueFallbackImage(
  { newsCategory, scope, updateCategory, patchAnalysis }: Pick<Issue, 'newsCategory' | 'scope' | 'updateCategory' | 'patchAnalysis'>,
): string {
  if (newsCategory) return CATEGORY_IMAGES[newsCategory]
  if (patchAnalysis) return '/images/editorial/patch.webp'
  if (scope === 'platform_wide' || scope === 'industry') return CATEGORY_IMAGES.industry
  if (scope === 'company' || updateCategory === 'operations') return CATEGORY_IMAGES.company
  return CATEGORY_IMAGES.game
}
