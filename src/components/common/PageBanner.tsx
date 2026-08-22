import { classNames } from '../../utils/classNames'

export interface PageBannerProps {
  title: string
  subtitle?: string
  className?: string
}

export function PageBanner({ title, subtitle, className }: PageBannerProps) {
  return (
    <section
      className={classNames(
        'app-page-banner relative w-full min-w-0 overflow-hidden px-4 py-8 sm:px-8 sm:py-12 md:px-10 md:py-14',
        className,
      )}
      aria-labelledby="page-banner-title"
    >
      <div className="relative z-10 max-w-3xl min-w-0">
        <h1
          id="page-banner-title"
          className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl"
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-white/90 sm:mt-4 sm:text-base md:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  )
}
