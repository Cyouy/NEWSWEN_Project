export type IssueType = 'update' | 'news'

export type SortOrder = 'latest' | 'important'

export type ContentScope = 'game' | 'company' | 'industry' | 'platform_wide'

export const NEWS_CATEGORIES = {
  release: '신작 개발·출시',
  game: '게임 이슈',
  company: '게임사 이슈',
  industry: '산업 뉴스',
} as const

export type NewsCategory = keyof typeof NEWS_CATEGORIES

export const UPDATE_CATEGORIES = {
  patch: '패치',
  event: '이벤트',
  operations: '점검·운영',
} as const

export type UpdateCategory = keyof typeof UPDATE_CATEGORIES

export interface Game {
  id: string
  name: string
  genre: string
  aliases?: string[]
  /** 편집자가 확인한 현재 적용 버전. 패치 분석을 제공하는 게임에 등록한다. */
  currentPatchVersion?: string
  patchVerification?: PatchVerification
  patchTimeline?: string[]
  companyIds?: string[]
  isDemo?: boolean
}

export interface IssueSource {
  label: string
  url: string
}

export interface PatchVerification {
  checkedAt: string
  scope: string
  sourceUrl: string
}

export interface PatchAnalysis {
  version: string
  mode: string
  reviewedAt: string
  rollout?: { platform: string; date: string }[]
  changes: string[]
  recommendations: {
    name: string
    core: string[]
    reason: string
    condition: string
  }[]
  cautions?: string[]
  evidence?: 'confirmed'
  comparison?: { subject: string; before: string; after: string }[]
}

export interface ArticleBody {
  lead: string
  sections: { heading?: string; paragraphs: string[] }[]
  editedAt?: string
}

/** 데이터 파일(또는 추후 API)에 저장되는 원본 형태 */
export interface IssueRecord {
  id: string
  /** 특정 게임과 관련 없는 산업 뉴스는 null */
  gameId: string | null
  companyIds: string[]
  scope: ContentScope
  type: IssueType
  category: string
  newsCategory?: NewsCategory
  updateCategory?: UpdateCategory
  title: string
  summary: string
  details?: string[]
  article?: ArticleBody
  schedule?: { startsAt: string; endsAt: string; label?: string }
  connections?: { issueId: string; label: string }[]
  publishedAt: string
  source: string
  sourceUrl: string | null
  sourceSection?: string
  image: string | null
  keywords: string[]
  isDemo: boolean
  isFeatured?: boolean
  context?: {
    facts?: string
    allegations?: string
    response?: string
    followUp?: string
  }
  patchAnalysis?: PatchAnalysis
  additionalSources?: IssueSource[]
  /** 1(낮음) ~ 5(높음) */
  priority?: number
  priorityReason?: string
}

/** 화면에서 사용하는 형태 (게임명이 결합됨) */
export interface Issue extends IssueRecord {
  gameName: string | null
  gameAliases: string[]
  companyName: string | null
  companySearchTerms: string[]
  currentPatchVersion?: string
  patchVerification?: PatchVerification
}

export interface IssueQuery {
  gameId?: string
  companyId?: string
  newsCategory?: NewsCategory
  updateCategory?: UpdateCategory
  featured?: boolean
  type?: IssueType
  keyword?: string
  sort?: SortOrder
  limit?: number
}

export const ISSUE_TYPE_LABEL: Record<IssueType, string> = {
  update: '게임 업데이트',
  news: '게임 뉴스',
}

export const SORT_LABEL: Record<SortOrder, string> = {
  latest: '최신순',
  important: '주요순',
}
