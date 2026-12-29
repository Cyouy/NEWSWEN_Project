export type IssueType = 'update' | 'news'

export type SortOrder = 'latest' | 'important'

export interface Game {
  id: string
  name: string
  genre: string
}

/** 데이터 파일(또는 추후 API)에 저장되는 원본 형태 */
export interface IssueRecord {
  id: string
  /** 특정 게임과 관련 없는 산업 뉴스는 null */
  gameId: string | null
  type: IssueType
  category: string
  title: string
  summary: string
  details: string[]
  publishedAt: string
  source: string
  sourceUrl: string
  image: string | null
  keywords: string[]
  /** 1(낮음) ~ 5(높음) */
  importance: number
}

/** 화면에서 사용하는 형태 (게임명이 결합됨) */
export interface Issue extends IssueRecord {
  gameName: string | null
  isSample: boolean
}

export interface IssueQuery {
  gameId?: string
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
