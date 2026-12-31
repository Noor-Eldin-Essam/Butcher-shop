import { useLanguage } from '../hooks/useLanguage.ts'
import { Notice } from './Notice.tsx'
import { PhoneLink } from './PhoneLink.tsx'

/** The shop does not take orders now. */
export function ClosedNotice({ contactPhone }: { contactPhone: string | null }) {
  const { texts } = useLanguage()

  return (
    <Notice>
      <p>
        <strong>{texts.closedTitle}</strong> {texts.closedText}
      </p>
      {contactPhone && (
        <p>
          {texts.callShop} <PhoneLink phone={contactPhone} />
        </p>
      )}
    </Notice>
  )
}
