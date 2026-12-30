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
const issueById = new Map(contents.map((issue) => [issue.id, issue]))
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

for (const game of games) {
  validateCompanies(game)
  if (game.currentPatchVersion !== undefined) text(game.currentPatchVersion, `${game.id}: 공식 적용 버전`)
  if (!game.patchVerification) continue
  text(game.currentPatchVersion, `${game.id}: 확인한 공식 버전`)
  date(game.patchVerification.checkedAt, `${game.id}: 버전 확인일`)
  text(game.patchVerification.scope, `${game.id}: 버전 확인 범위`)
  https(game.patchVerification.sourceUrl, `${game.id}: 공식 버전 출처`)
}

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
  if (issue.type === 'update' && (!issue.isDemo || issue.updateCategory !== undefined)) {
    assert(['patch', 'event', 'operations'].includes(issue.updateCategory), `${label}: 업데이트 분류`)
  }
  assert.equal(typeof issue.isDemo, 'boolean', `${label}: 시연 여부`)
  for (const key of ['title', 'category', 'summary', 'source']) text(issue[key], `${label}: ${key}`)
  date(issue.publishedAt, `${label}: 게시일`)
  if (issue.article !== undefined) {
    assert(issue.article && typeof issue.article === 'object', `${label}: 기사 구조`)
    text(issue.article.lead, `${label}: 리드`)
    assert(Array.isArray(issue.article.sections) && issue.article.sections.length > 0, `${label}: 기사 본문`)
    for (const section of issue.article.sections) {
      if (section.heading !== undefined) text(section.heading, `${label}: 소제목`)
      assert(Array.isArray(section.paragraphs) && section.paragraphs.length > 0, `${label}: 본문 문단`)
      for (const paragraph of section.paragraphs) text(paragraph, `${label}: 본문 문단`)
    }
    if (issue.article.editedAt !== undefined) {
      date(issue.article.editedAt, `${label}: 수정일`)
      assert(issue.article.editedAt.slice(0, 10) >= issue.publishedAt.slice(0, 10), `${label}: 게시일 이후 수정`)
    }
  }
  if (!issue.article || issue.details !== undefined) {
    assert(Array.isArray(issue.details) && issue.details.length > 0, `${label}: 주요 내용`)
    for (const line of issue.details) text(line, `${label}: 본문 항목`)
  }
  assert(issue.isDemo || !gameById.get(issue.gameId)?.isDemo, `${label}: 공개 콘텐츠의 시연 게임 참조`)
  if (issue.schedule !== undefined) {
    assert(issue.schedule && typeof issue.schedule === 'object', `${label}: 일정 구조`)
    if (issue.schedule.label !== undefined) text(issue.schedule.label, `${label}: 일정 제목`)
    for (const key of ['startsAt', 'endsAt']) {
      const value = issue.schedule[key]
      date(value, `${label}: 일정 ${key}`)
      assert(/T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(value), `${label}: 일정 시간대`)
    }
    assert(Date.parse(issue.schedule.startsAt) < Date.parse(issue.schedule.endsAt), `${label}: 일정 순서`)
  }
  if (issue.connections !== undefined) {
    assert(Array.isArray(issue.connections), `${label}: 기사 연결`)
    const connected = new Set()
    for (const connection of issue.connections) {
      const target = issueById.get(connection.issueId)
      assert(target && target.id !== label && !target.isDemo && !connected.has(target.id), `${label}: 공개 기사 연결 대상`)
      text(connection.label, `${label}: 기사 연결 표시`)
      connected.add(target.id)
    }
  }
  if (!issue.isDemo || issue.sourceUrl) https(issue.sourceUrl, `${label}: 원문 주소`)
  if (issue.sourceSection !== undefined) {
    text(issue.sourceSection, `${label}: 원문 구역 안내`)
    https(issue.sourceUrl, `${label}: 구역 안내가 있는 원문 주소`)
  }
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
    assert(issue.type === 'update' && (issue.isDemo || issue.updateCategory === 'patch') && gameById.has(issue.gameId), `${label}: 패치 분석 대상`)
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
    for (const row of analysis.comparison ?? []) {
      for (const key of ['subject', 'before', 'after']) text(row[key], `${label}: 패치 비교 ${key}`)
    }
  }
}

for (const game of games.filter((item) => item.patchTimeline)) {
  const ids = game.patchTimeline
  assert(Array.isArray(ids) && ids.length >= 2 && new Set(ids).size === ids.length, `${game.id}: 패치 타임라인 구성`)
  const patches = ids.map((id) => issueById.get(id))
  assert(patches.every((issue) => issue?.patchAnalysis && issue.gameId === game.id && !issue.isDemo), `${game.id}: 공개 패치 타임라인 참조`)
  assert.equal(new Set(patches.map((issue) => issue.patchAnalysis.version)).size, ids.length, `${game.id}: 패치 버전 중복`)
  assert(patches.every((issue, index) => index === 0 || Date.parse(issue.publishedAt) >= Date.parse(patches[index - 1].publishedAt)), `${game.id}: 패치 타임라인 날짜 순서`)
}

const initialSnapshot = process.argv.includes('--initial-snapshot')
if (initialSnapshot || process.argv.includes('--release') || process.env.VERCEL === '1') {
  const publishedGames = games.filter((game) => !game.isDemo)
  const published = contents.filter((item) => !item.isDemo)
  const updates = published.filter((item) => item.type === 'update')
  const news = published.filter((item) => item.type === 'news')
  const analyses = updates.filter((item) => item.patchAnalysis)
  for (const game of publishedGames) text(game.selection?.reason, `${game.id}: 선정 근거`)
  if (initialSnapshot) {
    assert.equal(publishedGames.length, 12, '공개 게임 수')
    assert.equal(publishedGames.filter((game) => game.selection?.group === 'established').length, 8, '유명 게임 수')
    assert.equal(publishedGames.filter((game) => game.selection?.group === 'trending').length, 4, '화제 게임 수')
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
  }
  for (const id of ['tft', 'pubg', 'league-of-legends', 'valorant']) {
    assert(analyses.some((item) => item.gameId === id), `필수 분석 게임 ${id}`)
  }
  for (const company of companies.filter((item) => item.kind === 'publisher')) {
    assert(news.some((item) => item.companyIds.includes(company.id)), `${company.name}: 공개 뉴스 없음`)
  }
  console.log(`Release validated: ${publishedGames.length} games, ${updates.length} updates, ${news.length} news, ${analyses.length} patch analyses.`)
}

console.log(`Validated ${games.length} games, ${companies.length} companies/platforms, and ${contents.length} content records.`)
