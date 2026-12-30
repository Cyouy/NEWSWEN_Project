import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { SITE } from './site'

export const shareImageSize = { width: 1200, height: 630 }

export async function createShareImage(title: string, note?: string) {
  const font = await readFile(join(process.cwd(), 'public/fonts/newswen-share.ttf'))
  const fontSize = title.length > 40 ? 52 : 64
  const lines: string[] = []
  let line = ''
  const estimateWidth = (value: string) => [...value].reduce((width, char) => width + (/^[\x00-\x7f]$/.test(char) ? 0.64 : 1), 0)
  for (const word of title.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word
    if (line && estimateWidth(candidate) * fontSize > 990) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)

  return new ImageResponse(
    <div style={{
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%',
      background: '#f4f5f7', color: '#1b1d22', borderTop: '10px solid #5055b1', padding: '54px 72px',
      fontFamily: 'NEWSWEN Share', fontWeight: 700,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, letterSpacing: '-1px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: 12, background: '#5055b1' }}>
          <svg width="34" height="34" viewBox="0 0 24 24"><path fill="#fff" d="M7 5.5h2.7l4.6 8.2V5.5H17v13h-2.7l-4.6-8.2v8.2H7z" /></svg>
        </div>
        {SITE.name}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 1056, fontSize, lineHeight: 1.3, letterSpacing: '-1.5px' }}>
        {lines.map((text, index) => <div key={index} style={{ display: 'flex' }}>{text}</div>)}
      </div>
      <div style={{ display: 'flex', borderTop: '2px solid #c9ccd2', paddingTop: 20, minHeight: 58, color: '#3f4391', fontSize: 24 }}>
        {note}
      </div>
    </div>,
    {
      ...shareImageSize,
      fonts: [{ name: 'NEWSWEN Share', data: Uint8Array.from(font).buffer, weight: 700 }],
    },
  )
}
