import Link from 'next/link'
import { FileQuestion } from 'lucide-react'
import { EmptyState } from '@/components/states/empty-state'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <EmptyState
      icon={<FileQuestion />}
      title="해당 정보를 찾을 수 없습니다"
      description="주소가 잘못되었거나 삭제된 정보일 수 있습니다."
    >
      <Link href="/" className={buttonVariants({ className: 'h-10 px-4' })}>
        메인 화면으로 돌아가기
      </Link>
    </EmptyState>
  )
}
