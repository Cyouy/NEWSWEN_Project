import 'server-only'
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'

const maxBodyBytes = 8192
const controlCharacters = /\p{Cc}/gu

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key))
  })
}

export class CommentRequestError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function assertCommentOrigin(request: Request) {
  const host = request.headers.get('host')
  const protocol = process.env.VERCEL === '1' ? 'https:' : new URL(request.url).protocol
  if (!host || request.headers.get('origin') !== `${protocol}//${host}`) {
    throw new CommentRequestError(403, '이 사이트에서만 댓글을 작성하거나 삭제할 수 있습니다.')
  }
}

export async function readCommentBody(request: Request): Promise<Record<string, unknown>> {
  const invalid = new CommentRequestError(400, '요청 형식이 올바르지 않습니다.')
  const tooLarge = new CommentRequestError(413, '요청이 너무 큽니다.')
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') throw invalid
  if (Number(request.headers.get('content-length')) > maxBodyBytes) throw tooLarge
  const reader = request.body?.getReader()
  if (!reader) throw invalid

  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBodyBytes) {
        await reader.cancel()
        throw tooLarge
      }
      chunks.push(value)
    }
    const data: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)))
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw invalid
    return data as Record<string, unknown>
  } catch (error) {
    throw error === tooLarge ? tooLarge : invalid
  } finally {
    reader.releaseLock()
  }
}

export function requireCommentPassword(password: unknown) {
  if (typeof password !== 'string' || !password.trim() || [...password].length < 4 || [...password].length > 32) {
    throw new CommentRequestError(400, '비밀번호는 4~32자로 입력해 주세요.')
  }
  return password
}

export function parseCommentFields(body: Record<string, unknown>) {
  if (body.nickname !== undefined && typeof body.nickname !== 'string') {
    throw new CommentRequestError(400, '닉네임을 확인해 주세요.')
  }
  const nickname = (body.nickname ?? '').replace(controlCharacters, '').trim() || '익명'
  if ([...nickname].length > 20) throw new CommentRequestError(400, '닉네임은 20자까지 입력할 수 있습니다.')

  const content = typeof body.content === 'string'
    ? body.content.replace(/\r\n?/g, '\n').split('\n')
      .map((line) => line.replace(/[^\S\n]+/gu, ' ').replace(controlCharacters, '').trimEnd())
      .join('\n').trim()
    : ''
  if ([...content].length < 2 || [...content].length > 500) {
    throw new CommentRequestError(400, '댓글은 2~500자로 입력해 주세요.')
  }
  return { nickname, content, password: requireCommentPassword(body.password) }
}

export function requireCommentId(value: unknown) {
  const id = typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : value
  if (typeof id !== 'string' || id.length > 19 || !/^[1-9]/.test(id) || /[^0-9]/.test(id)
    || (id.length === 19 && id > '9223372036854775807')) {
    throw new CommentRequestError(400, '댓글 번호가 올바르지 않습니다.')
  }
  return id
}

export function getCommentIpHash(request: Request) {
  const secret = process.env.COMMENT_IP_SALT
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error('COMMENT_IP_SALT is missing or invalid')

  // Next's standalone Request has no trusted socket address. Local callers share a bucket.
  const ip = process.env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for')?.trim() : '127.0.0.1'
  if (!ip || !isIP(ip)) throw new Error('Trusted client IP is unavailable')
  return createHmac('sha256', Buffer.from(secret, 'hex')).update(ip).digest('hex')
}

export async function hashCommentPassword(password: string) {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

export async function verifyCommentPassword(password: string, hash: string) {
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash)) return false
  const [salt, expected] = hash.split(':')
  const key = await deriveKey(password, Buffer.from(salt, 'hex'))
  return timingSafeEqual(key, Buffer.from(expected, 'hex'))
}
