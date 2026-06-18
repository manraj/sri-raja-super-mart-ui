import { classNames } from '../../utils/classNames'

export interface SectionTitleProps {
  title: string
  subtitle?: string
  centered?: boolean
  id?: string
  className?: string
}

export function SectionTitle({
  title,
  subtitle,
  centered = false,
  id,
  className,
}: SectionTitleProps) {
  return (
    <header
      className={classNames(
        'mb-6 space-y-2 sm:mb-8 sm:space-y-3',
        centered && 'text-center',
        className,
      )}
    >
      <h2
        id={id}
        className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl md:text-3xl"
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={classNames(
            'max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base md:text-lg',
            centered && 'mx-auto',
          )}
        >
          {subtitle}
        </p>
      )}
    </header>
  )
}
