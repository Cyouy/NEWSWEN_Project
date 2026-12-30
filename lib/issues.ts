import 'server-only'
import gamesFile from '@/data/games.json'
import contentsFile from '@/data/contents.json'
import metadataFile from '@/data/metadata.json'
import { getCompany } from './companies'
import type { ContentScope, Game, Issue, IssueQuery, IssueRecord, IssueType, NewsCategory, SortOrder, UpdateCategory } from './types'
import { ISSUE_TYPE_LABEL, NEWS_CATEGORIES, UPDATE_CATEGORIES } from './types'

const allowDemo = process.env.VERCEL !== '1'
  && (process.env.NODE_ENV === 'development' || process.env.NEWSWEN_DEMO === '1')

/*
  데이터 접근 계층. 화면은 이 파일의 함수만 사용합니다.
  실제 API·DB를 연결할 때는 loadGames / loadIssueRecords 내부만 교체하면 됩니다.
*/

async function loadGames(): Promise<Game[]> {
  return gamesFile.games.filter((game) => allowDemo || !('isDemo' in game && game.isDemo))
}

async function loadIssueRecords(): Promise<IssueRecord[]> {
  return contentsFile.filter((record) => allowDemo || !record.isDemo).map(({ type, scope, newsCategory, updateCategory, patchAnalysis, ...record }) => {
    if (type !== 'update' && type !== 'news') {
      throw new Error(`지원하지 않는 콘텐츠 유형: ${record.id}`)
    }
    return {
      ...record,
      type,
      scope: scope as ContentScope,
      newsCategory: newsCategory as NewsCategory | undefined,
      updateCategory: updateCategory === 'patch' || updateCategory === 'event' || updateCategory === 'operations'
        ? updateCategory
        : undefined,
      patchAnalysis: patchAnalysis && {
        ...patchAnalysis,
        evidence: 'evidence' in patchAnalysis && patchAnalysis.evidence === 'confirmed' ? 'confirmed' : undefined,
      },
    }
  })
}

export async function getLastUpdated(): Promise<string> {
  return metadataFile.lastUpdated
}

export async function getGames(): Promise<Game[]> {
  return loadGames()
}

async function getAllIssues(): Promise<Issue[]> {
  const [games, records] = await Promise.all([loadGames(), loadIssueRecords()])
  const gameById = new Map(games.map((game) => [game.id, game]))
  return records.map((record) => {
    const game = record.gameId ? gameById.get(record.gameId) : undefined
    const primaryCompany = getCompany(record.companyIds[0])
    const companySearchTerms = record.companyIds.flatMap((id) => {
      const company = getCompany(id)
      return company ? [company.name, ...company.aliases] : []
    })
    const currentVersion = game?.currentPatchVersion
    const patchAnalysis = record.type === 'update'
      ? record.patchAnalysis
      : undefined

    return {
      ...record,
      gameName: game?.name ?? null,
      gameAliases: game?.aliases ?? [],
      companyName: primaryCompany?.name ?? null,
      companySearchTerms,
      patchAnalysis,
      currentPatchVersion: currentVersion,
      patchVerification: game?.patchVerification,
    }
  })
}

export function sortIssues(issues: Issue[], sort: IssueQuery['sort'] = 'latest'): Issue[] {
  const byDate = (a: Issue, b: Issue) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  return [...issues].sort((a, b) =>
    sort === 'important' ? (b.priority ?? 0) - (a.priority ?? 0) || byDate(a, b) : byDate(a, b),
  )
}

function matchesKeyword(issue: Issue, keyword: string): boolean {
  const q = keyword.trim().toLowerCase()
  if (!q) return false
  return [
    issue.gameName ?? '',
    ...issue.gameAliases,
    ...issue.companySearchTerms,
    issue.title,
    issue.summary,
    issue.category,
    ISSUE_TYPE_LABEL[issue.type],
    issue.patchAnalysis?.version ?? '',
    ...(issue.patchAnalysis?.recommendations.flatMap(({ name, core }) => [name, ...core]) ?? []),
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
  if (query.featured) list = list.filter((i) => i.isFeatured)
  if (query.companyId) {
    const companyId = query.companyId
    const company = getCompany(companyId)
    list = list.filter((i) => i.companyIds.includes(companyId) && (
      company?.kind === 'platform'
        ? i.scope === 'platform_wide' && i.gameId === null
        : i.type === 'news' && i.scope !== 'platform_wide'
    ))
  }
  if (query.newsCategory) list = list.filter((i) => i.newsCategory === query.newsCategory)
  if (query.updateCategory) list = list.filter((i) => i.type === 'update' && i.updateCategory === query.updateCategory)
  if (query.keyword !== undefined) {
    const keyword = query.keyword
    list = list.filter((i) => matchesKeyword(i, keyword))
  }
  list = sortIssues(list, query.sort)
  return query.limit ? list.slice(0, query.limit) : list
}

export async function getIssueById(id: string): Promise<Issue | null> {
  const all = await getAllIssues()
  return all.find((i) => i.id === id) ?? null
}

export async function getPatchTimeline(issue: Issue) {
  const game = issue.gameId && (await loadGames()).find((game) => game.id === issue.gameId)
  if (!game || !game.patchTimeline?.includes(issue.id)) return []

  const available = new Map((await getAllIssues()).map((item) => [item.id, item]))
  return game.patchTimeline.flatMap((id) => {
    const item = available.get(id)
    if (!item?.patchAnalysis) return []
    return [{ id, version: item.patchAnalysis.version, isCurrent: item.patchAnalysis.version === game.currentPatchVersion }]
  })
}

export async function getLatestPatchAnalysis(issue: Issue) {
  if (issue.isDemo || !issue.gameId || issue.updateCategory !== 'patch') return undefined
  const patches = await getIssues({ gameId: issue.gameId, type: 'update', updateCategory: 'patch' })
  const latest = patches.find((item) => !item.isDemo && item.patchAnalysis)
  if (!latest?.patchAnalysis) return undefined
  return { id: latest.id, version: latest.patchAnalysis.version, reviewedAt: latest.patchAnalysis.reviewedAt }
}

export async function getRelatedIssues(issue: Issue, limit = 3): Promise<Issue[]> {
  const list = await getAllIssues()
  const connected = new Set(issue.connections?.map(({ issueId }) => issueId))
  return sortIssues(list.filter((candidate) => {
    if (candidate.id === issue.id || connected.has(candidate.id)) return false
    if (issue.gameId) return candidate.gameId === issue.gameId
    return issue.scope === 'company'
      && candidate.type === 'news'
      && candidate.scope !== 'platform_wide'
      && candidate.companyIds.some((id) => issue.companyIds.includes(id))
  })).slice(0, limit)
}

export async function getArticleConnections(issue: Issue) {
  if (!issue.connections?.length) return []
  const byId = new Map((await getAllIssues()).map((item) => [item.id, item]))
  return issue.connections.flatMap(({ issueId, label }) => {
    const item = byId.get(issueId)
    return item && !item.isDemo ? [{ id: item.id, title: item.title, publishedAt: item.publishedAt, label }] : []
  })
}

/* URL 검색 파라미터 해석 */

export type RawSearchParams = Record<string, string | string[] | undefined>

export function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export async function parseListParams(params: RawSearchParams) {
  const games = await loadGames()
  const game = first(params.game)
  const requestedType = first(params.type)
  const sort: SortOrder = first(params.sort) === 'important' ? 'important' : 'latest'
  const type: IssueType | undefined = requestedType === 'update' || requestedType === 'news' ? requestedType : undefined
  const category = first(params.category)
  return {
    gameId: games.some((g) => g.id === game) ? game : undefined,
    sort,
    type,
    company: getCompany(first(params.company)),
    newsCategory: category && Object.hasOwn(NEWS_CATEGORIES, category) ? category as NewsCategory : undefined,
    updateCategory: category && Object.hasOwn(UPDATE_CATEGORIES, category) ? category as UpdateCategory : undefined,
    q: first(params.q)?.trim() ?? '',
    simulateError: allowDemo && first(params.demo) === 'error',
  }
}
