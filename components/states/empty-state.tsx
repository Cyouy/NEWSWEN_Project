import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type EmptyStateTone = 'neutral' | 'warning' | 'danger'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  badge?: string
  tone?: EmptyStateTone
  children?: ReactNode
  className?: string
}

const TONE_STYLES: Record<EmptyStateTone, { container: string; icon: string; badge: string }> = {
  neutral: {
    container: 'border-dashed border-input/60 bg-card',
    icon: 'bg-muted text-muted-foreground',
    badge: 'bg-muted text-muted-foreground',
  },
  warning: {
    container: 'border-warning/35 bg-card',
    icon: 'bg-warning-soft text-warning',
    badge: 'bg-warning-soft text-warning',
  },
  danger: {
    container: 'border-destructive/30 bg-card',
    icon: 'bg-destructive/10 text-destructive',
    badge: 'bg-destructive/10 text-destructive',
  },
}

/** 결과 없음, 정보 없음, 오류 등 예외 상황 공용 안내 영역 */
export function EmptyState({
  icon,
  title,
  description,
  badge,
  tone = 'neutral',
  children,
  className,
}: EmptyStateProps) {
  const styles = TONE_STYLES[tone]

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border px-6 py-12 text-center shadow-[var(--shadow-card)] sm:py-14',
        styles.container,
        className,
      )}
    >
      <span className={cn('flex size-11 items-center justify-center rounded-full [&_svg]:size-5', styles.icon)}>
        {icon}
      </span>
      {badge && (
        <span className={cn('inline-flex h-[22px] items-center rounded-md px-2 text-[11px] font-bold', styles.badge)}>
          {badge}
        </span>
      )}
      <h2 className="text-section-title font-extrabold tracking-tight text-balance text-foreground">{title}</h2>
      {description && (
        <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}
