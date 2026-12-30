import type { Metadata } from 'next'
import { MyGames, type FavoriteIssue } from '@/components/issue/my-games'
import { getGames, getIssues } from '@/lib/issues'

export const metadata: Metadata = { title: '관심 게임' }

export default async function MyGamesPage() {
  const [allGames, allIssues] = await Promise.all([getGames(), getIssues()])
  const games = allGames.filter((game) => !game.isDemo).map(({ id, name }) => ({ id, name }))
  const gameIds = new Set(games.map(({ id }) => id))
  const issues = allIssues.flatMap<FavoriteIssue>((issue) => {
    if (issue.isDemo || !issue.gameId || !gameIds.has(issue.gameId)) return []
    const { id, gameId, gameName, title, summary, publishedAt, type } = issue
    return [{ id, gameId, gameName, title, summary, publishedAt, type }]
  })

  return <MyGames games={games} issues={issues} />
}
