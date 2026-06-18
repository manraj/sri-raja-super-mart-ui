import type { ReactNode } from 'react'
import { classNames } from '../../utils/classNames'

export interface CardContainerProps {
  children: ReactNode
  className?: string
}

export function CardContainer({ children, className }: CardContainerProps) {
  return (
    <article
      className={classNames(
        'min-w-0 rounded-xl border border-slate-200/80 bg-white p-4 sm:rounded-2xl sm:p-5 md:p-6',
        'shadow-sm transition-shadow hover:shadow-md',
        className,
      )}
    >
      {children}
    </article>
  )
}
