import type { IssueType, NewsCategory, SortOrder } from './types'

const listPaths = ['/', '/news', '/updates', '/search', '/my-games'] as const
export type ListPath = typeof listPaths[number]

export type ListParams = {
  q?: string
  game?: string
  company?: string
  category?: NewsCategory | string
  type?: IssueType | string
  sort?: SortOrder
}

export function listHref(path: ListPath, params: ListParams = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value && !(key === 'sort' && value === 'latest')) query.set(key, value)
  }
  return query.size ? `${path}?${query}` : path
}

export function detailHref(id: string, from?: string) {
  const path = `/issues/${encodeURIComponent(id)}`
  return from ? `${path}?${new URLSearchParams({ from })}` : path
}

export function safeListHref(value: string | null | undefined): string | undefined {
  if (!value || value.length > 2048 || !/^\/(?:$|[^/\\])/.test(value) || /[\\\x00-\x1f]/.test(value)) return
  const origin = 'https://newswen.invalid'
  const url = new URL(value, origin)
  if (url.origin !== origin || url.hash) return
  if (!listPaths.some((path) => path === url.pathname)) return
  return url.pathname + url.search
}
