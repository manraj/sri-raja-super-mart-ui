import { siteContent } from '../../data/siteContent'
import { classNames } from '../../utils/classNames'

type StoreAddressProps = {
  className?: string
  showTamil?: boolean
  compact?: boolean
}

export function StoreAddress({
  className,
  showTamil = true,
  compact = false,
}: StoreAddressProps) {
  const { contact } = siteContent

  return (
    <address className={classNames('not-italic leading-relaxed', className)}>
      <p className="font-semibold text-text-primary">{contact.storeName}</p>
      <p
        className={classNames(
          'mt-1 font-bold tracking-tight text-text-primary',
          compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl md:text-3xl',
        )}
      >
        {contact.landmark}
      </p>
      <p className="mt-2 text-text-secondary">{contact.complex}</p>
      <p className="mt-1 text-text-secondary">{contact.addressLine}</p>
      {showTamil && (
        <p lang="ta" className="mt-3 text-text-secondary">
          {contact.addressTamil}
        </p>
      )}
    </address>
  )
}
