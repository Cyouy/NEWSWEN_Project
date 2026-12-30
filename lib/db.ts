import 'server-only'
import { neon } from '@neondatabase/serverless'

export function getCommentSql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is missing')
  return neon(url)
}
