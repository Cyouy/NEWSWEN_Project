import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

function read(name) {
  return JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))
}

function uniqueIds(records, name) {
  const ids = new Set()
  for (const record of records) {
    assert.match(record.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${name}: 잘못된 ID`)
    assert(!ids.has(record.id), `${name}: 중복 ID ${record.id}`)
    ids.add(record.id)
  }
  return ids
}

function text(value, label) {
  assert(typeof value === 'string' && value.trim(), label)
}

function date(value, label) {
  assert(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(value) && Number.isFinite(Date.parse(value)), label)
  assert.equal(new Date(value.slice(0, 10)).toISOString().slice(0, 10), value.slice(0, 10), label)
}

function https(value, label) {
  assert(typeof value === 'string' && value.startsWith('https://'), label)
  const url = new URL(value)
  assert(!url.username && !url.password && url.hostname !== 'example.com', label)
}

const companies = read('companies')
const { games } = read('games')
const contents = read('contents')
const { lastUpdated } = read('metadata')
const companyIds = uniqueIds(companies, '게임사 및 플랫폼')
const gameIds = uniqueIds(games, '게임')
const gameById = new Map(games.map((game) => [game.id, game]))
uniqueIds(contents, '콘텐츠')
date(lastUpdated, '마지막 갱신일')

assert.deepEqual(
  companies.map(({ id, kind }) => [id, kind]),
  ['riot', 'krafton', 'nexon', 'blizzard', 'smilegate', 'ea', 'steam'].map((id) => [id, id === 'steam' ? 'platform' : 'publisher']),
  '게임사와 플랫폼 순서 또는 범위',
)

function validateCompanies(record) {
  assert(Array.isArray(record.companyIds), `${record.id}: 회사 목록`)
  const ids = new Set(record.companyIds)
  assert.equal(ids.size, record.companyIds.length, `${record.id}: 중복 회사`)
  for (const id of ids) assert(companyIds.has(id), `${record.id}: 잘못된 회사 ID ${id}`)
}

for (const game of games) validateCompanies(game)

for (const issue of contents) {
  const label = issue.id
  validateCompanies(issue)
  assert(issue.gameId === null || gameIds.has(issue.gameId), `${label}: 잘못된 게임 ID`)
  assert(['game', 'company', 'industry', 'platform_wide'].includes(issue.scope), `${label}: 범위`)
  assert.equal(issue.gameId !== null, issue.scope === 'game', `${label}: 게임 범위`)
  if (issue.scope === 'company') assert(issue.companyIds.some((id) => id !== 'steam'), `${label}: 회사 범위`)
  if (issue.scope === 'platform_wide') assert.deepEqual(issue.companyIds, ['steam'], `${label}: 스팀 범위`)
  assert(['update', 'news'].includes(issue.type), `${label}: 유형`)
  if (issue.type === 'news') assert(['release', 'game', 'company', 'industry'].includes(issue.newsCategory), `${label}: 뉴스 분류`)
  assert.equal(typeof issue.isDemo, 'boolean', `${label}: 시연 여부`)
  for (const key of ['title', 'category', 'summary', 'source']) text(issue[key], `${label}: ${key}`)
  date(issue.publishedAt, `${label}: 게시일`)
  assert(Array.isArray(issue.details) && issue.details.length > 0, `${label}: 본문`)
  if (!issue.isDemo || issue.sourceUrl) https(issue.sourceUrl, `${label}: 원문 주소`)
  if (issue.priority !== undefined) {
    assert(Number.isInteger(issue.priority) && issue.priority >= 0 && issue.priority <= 5, `${label}: 중요도`)
    if (!issue.isDemo) text(issue.priorityReason, `${label}: 중요도 근거`)
  }
  for (const source of issue.additionalSources ?? []) {
    text(source.label, `${label}: 추가 출처 이름`)
    https(source.url, `${label}: 추가 출처 주소`)
  }

  const analysis = issue.patchAnalysis
  if (analysis) {
    assert(issue.type === 'update' && gameById.get(issue.gameId)?.currentPatchVersion, `${label}: 패치 분석 대상`)
    text(analysis.version, `${label}: 분석 버전`)
    text(analysis.mode, `${label}: 분석 모드`)
    date(analysis.reviewedAt, `${label}: 검토일`)
    for (const rollout of analysis.rollout ?? []) {
      text(rollout.platform, `${label}: 적용 플랫폼`)
      date(rollout.date, `${label}: 적용일`)
    }
    assert(analysis.changes.length > 0 && Array.isArray(analysis.recommendations), `${label}: 분석 내용`)
    for (const recommendation of analysis.recommendations) {
      for (const key of ['name', 'reason', 'condition']) text(recommendation[key], `${label}: 추천 ${key}`)
      assert(recommendation.core.length > 0, `${label}: 추천 핵심 요소`)
    }
    if (analysis.evidence === 'confirmed') assert(issue.additionalSources?.length, `${label}: 확인된 분석의 추가 근거`)
  }
}

if (process.argv.includes('--release') || process.env.VERCEL === '1') {
  const publishedGames = games.filter((game) => !game.isDemo)
  const published = contents.filter((item) => !item.isDemo)
  const updates = published.filter((item) => item.type === 'update')
  const news = published.filter((item) => item.type === 'news')
  const analyses = updates.filter((item) => item.patchAnalysis)
  assert.equal(publishedGames.length, 12, '공개 게임 수')
  assert.equal(publishedGames.filter((game) => game.selection?.group === 'established').length, 8, '유명 게임 수')
  assert.equal(publishedGames.filter((game) => game.selection?.group === 'trending').length, 4, '화제 게임 수')
  for (const game of publishedGames) text(game.selection?.reason, `${game.id}: 선정 근거`)
  assert.equal(published.length, 50, '공개 콘텐츠 수')
  assert.equal(updates.length, 22, '공개 업데이트 수')
  assert.equal(news.length, 28, '공개 뉴스 수')
  for (const [bucket, count] of Object.entries({ patch: 12, event: 7, operations: 3 })) {
    assert.equal(updates.filter((item) => item.updateCategory === bucket).length, count, `업데이트 분류 ${bucket}`)
  }
  for (const [bucket, count] of Object.entries({ release: 10, game: 8, company: 7, industry: 3 })) {
    assert.equal(news.filter((item) => item.newsCategory === bucket).length, count, `뉴스 분류 ${bucket}`)
  }
  assert.equal(updates.filter((item) => item.scope === 'platform_wide' && item.updateCategory === 'operations').length, 1, '스팀 운영 업데이트 수')
  assert.equal(news.filter((item) => item.scope === 'platform_wide' && item.newsCategory === 'industry').length, 2, '스팀 산업·플랫폼 뉴스 수')
  assert(analyses.length >= 6 && analyses.length <= 10, '분석이 있는 업데이트 수')
  for (const id of ['tft', 'pubg', 'league-of-legends', 'valorant']) {
    assert(analyses.some((item) => item.gameId === id), `필수 분석 게임 ${id}`)
  }
  for (const company of companies.filter((item) => item.kind === 'publisher')) {
    assert(news.some((item) => item.companyIds.includes(company.id)), `${company.name}: 공개 뉴스 없음`)
  }
  const demoGames = new Set(games.filter((game) => game.isDemo).map((game) => game.id))
  assert(published.every((item) => !demoGames.has(item.gameId)), '공개 콘텐츠에 시연 게임 참조가 있습니다.')
  console.log(`Release validated: ${publishedGames.length} games, ${updates.length} updates, ${news.length} news, ${analyses.length} patch analyses.`)
}

console.log(`Validated ${games.length} games, ${companies.length} companies/platforms, and ${contents.length} content records.`)
