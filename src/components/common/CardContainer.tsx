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
        'app-card min-w-0 p-4 transition-shadow hover:shadow-md sm:p-5 md:p-6',
        className,
      )}
    >
      {children}
    </article>
  )
}
