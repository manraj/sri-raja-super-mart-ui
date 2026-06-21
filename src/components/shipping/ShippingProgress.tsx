import { classNames } from '../../utils/classNames'

type ShippingProgressProps = {
  steps: readonly string[]
  currentStep: number
  progressPercent: number
}

export function ShippingProgress({ steps, currentStep, progressPercent }: ShippingProgressProps) {
  return (
    <div className="relative w-full px-2 py-8 sm:px-8">
      <div
        className="absolute left-[8%] right-[8%] top-[2.25rem] h-1.5 rounded bg-slate-300"
        aria-hidden
      />
      <div
        className="absolute left-[8%] top-[2.25rem] h-1.5 rounded bg-primary transition-all duration-1000 ease-in-out"
        style={{ width: `${progressPercent}%` }}
        aria-hidden
      />
      <div className="relative z-10 flex justify-between px-[8%]">
        {steps.map((step, index) => (
          <div
            key={step}
            className={classNames(
              'w-[20%] text-center text-xs font-bold sm:text-sm',
              index <= currentStep ? 'text-primary' : 'text-text-secondary',
            )}
          >
            <div
              className={classNames(
                'mx-auto mb-2 h-4 w-4 rounded-full border-[3px] border-white sm:h-[18px] sm:w-[18px]',
                index <= currentStep ? 'bg-primary' : 'bg-slate-400',
              )}
              aria-hidden
            />
            <span>{step}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
