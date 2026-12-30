import { setTimeout } from 'node:timers/promises'
import {
  assertCommentOrigin,
  CommentRequestError,
  getCommentIpHash,
  hashCommentPassword,
  parseCommentFields,
  readCommentBody,
  requireCommentId,
  requireCommentPassword,
  verifyCommentPassword,
} from '@/lib/comment-security'
import { getCommentSql } from '@/lib/db'
import { getIssueById } from '@/lib/issues'

export const runtime = 'nodejs'

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function failure(error: unknown) {
  if (error instanceof CommentRequestError) return json({ error: error.message }, error.status)
  console.error('[comments] 서비스 처리 실패. Neon 연결, 스키마와 필수 환경 변수를 확인하세요.')
  return json({ error: '지금은 댓글을 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.' }, 503)
}

async function requirePublicIssue(id: unknown) {
  const issue = typeof id === 'string' && id ? await getIssueById(id) : null
  if (!issue || issue.isDemo) throw new CommentRequestError(404, '공개된 기사를 찾을 수 없습니다.')
  return issue.id
}

export async function GET(request: Request) {
  try {
    const issueId = await requirePublicIssue(new URL(request.url).searchParams.get('issueId'))
    const sql = getCommentSql()
    const comments = await sql`
      SELECT id::text AS id, issue_id AS "issueId", nickname, content, created_at AS "createdAt"
      FROM comments WHERE issue_id = ${issueId}
      ORDER BY created_at DESC, id DESC LIMIT 100
    `
    return json({ comments, count: comments.length })
  } catch (error) {
    return failure(error)
  }
}

export async function POST(request: Request) {
  try {
    assertCommentOrigin(request)
    const body = await readCommentBody(request)
    if (body.website !== undefined && body.website !== '') {
      throw new CommentRequestError(400, '댓글을 등록할 수 없습니다.')
    }
    const issueId = await requirePublicIssue(body.issueId)
    const { nickname, content, password } = parseCommentFields(body)
    const ipHash = getCommentIpHash(request)
    const sql = getCommentSql()
    const passwordHash = await hashCommentPassword(password)

    // Acquire the lock in a separate statement so the following snapshot sees concurrent inserts.
    const [, [result]] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${ipHash}, 0))`,
      sql`
        WITH limits AS (
          SELECT count(*) >= 20 AS hourly,
                 coalesce(bool_or(created_at > statement_timestamp() - interval '10 seconds'), false) AS cooldown
          FROM comments
          WHERE ip_hash = ${ipHash} AND created_at > statement_timestamp() - interval '1 hour'
        ), inserted AS (
          INSERT INTO comments (issue_id, nickname, content, password_hash, ip_hash, created_at)
          SELECT ${issueId}, ${nickname}, ${content}, ${passwordHash}, ${ipHash}, statement_timestamp()
          FROM limits WHERE NOT hourly AND NOT cooldown
          RETURNING id::text AS id, issue_id AS "issueId", nickname, content, created_at AS "createdAt"
        )
        SELECT hourly, cooldown, (SELECT row_to_json(inserted) FROM inserted) AS comment FROM limits
      `,
    ], { isolationLevel: 'ReadCommitted' })

    if (result.hourly) return json({ error: '작성 한도를 초과했습니다. 잠시 후 이용해 주세요.' }, 429)
    if (result.cooldown) return json({ error: '잠시 후 다시 작성해 주세요.' }, 429)
    return json({ comment: result.comment }, 201)
  } catch (error) {
    return failure(error)
  }
}

export async function DELETE(request: Request) {
  try {
    assertCommentOrigin(request)
    const body = await readCommentBody(request)
    const id = requireCommentId(body.id)
    const password = requireCommentPassword(body.password)
    const sql = getCommentSql()
    const [comment] = await sql`SELECT password_hash FROM comments WHERE id = ${id}`
    if (!comment) return json({ error: '댓글을 찾을 수 없습니다.' }, 404)
    if (!await verifyCommentPassword(password, comment.password_hash)) {
      await setTimeout(300)
      return json({ error: '비밀번호가 일치하지 않습니다.' }, 403)
    }

    const deleted = await sql`DELETE FROM comments WHERE id = ${id} AND password_hash = ${comment.password_hash} RETURNING id`
    if (!deleted.length) return json({ error: '댓글을 찾을 수 없습니다.' }, 404)
    return json({ deleted: true, id })
  } catch (error) {
    return failure(error)
  }
}
