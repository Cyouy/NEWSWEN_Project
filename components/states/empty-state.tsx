import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

/** 결과 없음, 정보 없음, 오류 등 예외 상황 공용 안내 영역 */
export function EmptyState({ icon, title, description, children, className }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center gap-3 rounded-lg border bg-card px-6 py-14 text-center',
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5">
        {icon}
      </span>
      <h2 className="text-lg font-bold text-balance">{title}</h2>
      {description && (
        <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}
