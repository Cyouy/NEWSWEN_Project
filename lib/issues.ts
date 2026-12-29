import 'server-only'
import gamesFile from '@/data/games.json'
import issuesFile from '@/data/issues.json'
import type { Game, Issue, IssueQuery, IssueRecord, IssueType, SortOrder } from './types'
import { ISSUE_TYPE_LABEL } from './types'

/*
  데이터 접근 계층. 화면은 이 파일의 함수만 사용합니다.
  실제 API·DB를 연결할 때는 loadGames / loadIssueRecords 내부만 교체하면 됩니다.
*/

async function loadGames(): Promise<Game[]> {
  return gamesFile.games
}

async function loadIssueRecords(): Promise<IssueRecord[]> {
  return issuesFile as IssueRecord[]
}

export async function getLastUpdated(): Promise<string> {
  return gamesFile.lastUpdated
}

export async function getGames(): Promise<Game[]> {
  return loadGames()
}

async function getAllIssues(): Promise<Issue[]> {
  const [games, records] = await Promise.all([loadGames(), loadIssueRecords()])
  const nameById = new Map(games.map((g) => [g.id, g.name]))
  return records.map((r) => ({
    ...r,
    gameName: r.gameId ? (nameById.get(r.gameId) ?? null) : null,
    isSample: true,
  }))
}

export function sortIssues(issues: Issue[], sort: SortOrder = 'latest'): Issue[] {
  const byDate = (a: Issue, b: Issue) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  return [...issues].sort((a, b) =>
    sort === 'important' ? b.importance - a.importance || byDate(a, b) : byDate(a, b),
  )
}

function matchesKeyword(issue: Issue, keyword: string): boolean {
  const q = keyword.trim().toLowerCase()
  if (!q) return false
  return [
    issue.gameName ?? '',
    issue.title,
    issue.summary,
    issue.category,
    ISSUE_TYPE_LABEL[issue.type],
    ...issue.keywords,
  ].some((field) =>
    field.toLowerCase().includes(q),
  )
}

export async function getIssues(query: IssueQuery = {}): Promise<Issue[]> {
  let list = await getAllIssues()
  // 특정 게임을 선택하면 게임 무관 산업 뉴스(gameId: null)는 제외됩니다.
  if (query.gameId) list = list.filter((i) => i.gameId === query.gameId)
  if (query.type) list = list.filter((i) => i.type === query.type)
  if (query.keyword !== undefined) list = list.filter((i) => matchesKeyword(i, query.keyword!))
  list = sortIssues(list, query.sort)
  return query.limit ? list.slice(0, query.limit) : list
}

export async function getIssueById(id: string): Promise<Issue | null> {
  const all = await getAllIssues()
  return all.find((i) => i.id === id) ?? null
}

export async function getRelatedIssues(issue: Issue, limit = 3): Promise<Issue[]> {
  if (!issue.gameId) return []
  const list = await getIssues({ gameId: issue.gameId, sort: 'latest' })
  return list.filter((i) => i.id !== issue.id).slice(0, limit)
}

/* URL 검색 파라미터 해석 */

export type RawSearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export async function parseListParams(params: RawSearchParams) {
  const games = await loadGames()
  const game = first(params.game)
  const sort = first(params.sort)
  const type = first(params.type)
  return {
    gameId: games.some((g) => g.id === game) ? game : undefined,
    sort: (sort === 'important' ? 'important' : 'latest') as SortOrder,
    type: (type === 'update' || type === 'news' ? type : undefined) as IssueType | undefined,
    q: first(params.q)?.trim() ?? '',
    simulateError: first(params.demo) === 'error',
  }
}
