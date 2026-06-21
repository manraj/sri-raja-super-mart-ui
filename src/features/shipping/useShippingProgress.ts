import { useEffect, useState } from 'react'
import { SHIPPING_STEPS } from './shippingSteps'

const STEP_INTERVAL_MS = 1500

export function useShippingProgress(active: boolean) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!active) {
      setCurrentStep(0)
      setIsComplete(false)
      return
    }

    setCurrentStep(0)
    setIsComplete(false)

    const interval = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= SHIPPING_STEPS.length - 1) {
          window.clearInterval(interval)
          setIsComplete(true)
          return prev
        }
        return prev + 1
      })
    }, STEP_INTERVAL_MS)

    return () => window.clearInterval(interval)
  }, [active])

  const progressPercent = (currentStep / (SHIPPING_STEPS.length - 1)) * 100

  return { steps: SHIPPING_STEPS, currentStep, progressPercent, isComplete }
}
