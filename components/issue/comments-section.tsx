'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { formatDateTime } from '@/lib/site'

type Comment = {
  id: string
  nickname: string
  content: string
  createdAt: string
}

const inputClass = 'min-h-11 w-full rounded-lg border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring'
const primaryButton = buttonVariants({ className: 'min-h-11 px-4' })
const secondaryButton = buttonVariants({ variant: 'outline', className: 'min-h-11 px-3' })
const loadErrorText = '댓글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'

async function commentRequest<T>(url: string, options: RequestInit, fallback: string): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...options })
    .catch(() => { throw new Error(fallback) })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new Error(data?.error ?? fallback)
  return data as T
}

export function CommentsSection({ issueId }: { issueId: string }) {
  const [comments, setComments] = useState<Comment[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [content, setContent] = useState('')
  const [postError, setPostError] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [pending, setPending] = useState(false)
  const length = [...content].length

  useEffect(() => {
    const controller = new AbortController()
    const url = `/api/comments?issueId=${encodeURIComponent(issueId)}`
    commentRequest<{ comments: Comment[] }>(url, { signal: controller.signal }, loadErrorText)
      .then(({ comments }) => {
        if (!controller.signal.aborted) setComments(comments)
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(loadErrorText)
      })
    return () => controller.abort()
  }, [issueId, reload])

  function retry() {
    setLoadError('')
    setReload((value) => value + 1)
  }

  async function postComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !comments) return
    const form = event.currentTarget
    const data = new FormData(form)
    setPostError('')
    setPending(true)
    try {
      const { comment } = await commentRequest<{ comment: Comment }>('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueId, ...Object.fromEntries(data) }),
      }, '댓글을 작성하지 못했습니다.')
      setComments([comment, ...comments].slice(0, 100))
      setContent('')
      form.reset()
    } catch (error) {
      setPostError(error instanceof Error ? error.message : '댓글을 작성하지 못했습니다.')
    } finally {
      setPending(false)
    }
  }

  async function deleteComment(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault()
    if (pending || !comments) return
    const password = new FormData(event.currentTarget).get('password')
    setDeleteError('')
    setPending(true)
    try {
      await commentRequest('/api/comments', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password }),
      }, '댓글을 삭제하지 못했습니다.')
      setComments(comments.length === 100 ? null : comments.filter((comment) => comment.id !== id))
      setDeleteId(null)
      if (comments.length === 100) retry()
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : '댓글을 삭제하지 못했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="comments-heading" className="flex min-w-0 flex-col gap-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="comments-heading" className="text-base font-bold tracking-tight">
          댓글{comments && <span className="ml-1.5 tabular-nums">{comments.length}</span>}
        </h2>
        <p className="text-sm text-muted-foreground">무기명 · 비밀번호로 본인 삭제</p>
      </header>

      <form onSubmit={postComment} className="rounded-xl border bg-card p-4 shadow-[var(--shadow-card)] sm:p-5">
        <fieldset disabled={pending || !comments} className="flex min-w-0 flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              닉네임 (선택)
              <input name="nickname" placeholder="익명" maxLength={40} className={inputClass} />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              비밀번호
              <input name="password" type="password" autoComplete="new-password" required minLength={4}
                maxLength={64} placeholder="삭제용 비밀번호 (4자 이상)" className={inputClass} />
            </label>
          </div>
          <div className="sr-only" aria-hidden="true">
            <input name="website" aria-label="웹사이트" tabIndex={-1} autoComplete="off" />
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            댓글 내용
            <textarea name="content" required rows={3} value={content} onChange={(event) => setContent(event.target.value)}
              placeholder="댓글을 남겨 주세요." aria-describedby="comment-length" className={inputClass} />
          </label>
          {postError && <p role="status" className="text-sm text-destructive">{postError}</p>}
          <div className="flex items-center justify-between gap-3">
            <span id="comment-length" className={`text-sm tabular-nums ${length > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {length} / 500
            </span>
            <button type="submit" className={primaryButton} disabled={length < 2 || length > 500}>댓글 작성</button>
          </div>
        </fieldset>
      </form>

      {loadError && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="text-sm text-destructive">{loadError}</p>
          <button type="button" onClick={retry} className={secondaryButton}>다시 시도</button>
        </div>
      )}
      {!comments && !loadError && <p role="status" className="text-sm text-muted-foreground">댓글을 불러오는 중입니다.</p>}
      {comments?.length === 0 && <p className="text-sm text-muted-foreground">첫 번째 댓글을 남겨 보세요.</p>}
      {!!comments?.length && (
        <ul className="divide-y rounded-xl border bg-card px-4 sm:px-5">
          {comments.map((comment) => (
            <li key={comment.id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
                  <strong className="wrap-anywhere text-sm">{comment.nickname}</strong>
                  <time dateTime={comment.createdAt} className="text-xs text-muted-foreground tabular-nums">
                    {formatDateTime(comment.createdAt)}
                  </time>
                </div>
                {deleteId !== comment.id && (
                  <button type="button" disabled={pending} className={secondaryButton} onClick={() => {
                    setDeleteError('')
                    setDeleteId(comment.id)
                  }}>삭제</button>
                )}
              </div>
              <p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed">{comment.content}</p>
              {deleteId === comment.id && (
                <form className="mt-3" onSubmit={(event) => deleteComment(event, comment.id)}>
                  <fieldset disabled={pending} className="flex min-w-0 flex-wrap items-end gap-2">
                    <label className="flex min-w-0 basis-full flex-col gap-1.5 text-sm font-medium sm:flex-1">
                      삭제용 비밀번호
                      <input autoFocus name="password" type="password" required minLength={4} maxLength={64}
                        autoComplete="off" className={inputClass} />
                    </label>
                    <button type="submit" className={primaryButton}>삭제 확인</button>
                    <button type="button" className={secondaryButton} onClick={() => setDeleteId(null)}>취소</button>
                  </fieldset>
                  {deleteError && <p role="status" className="mt-2 text-sm text-destructive">{deleteError}</p>}
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
