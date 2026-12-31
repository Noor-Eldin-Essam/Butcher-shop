import { Link } from 'react-router'
import { Message } from '../../components/Message.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getHomePath } from '../../i18n/language.ts'

export function NotFoundRoute() {
  const { language, texts } = useLanguage()

  return (
    <Message title={texts.notFoundTitle} text={texts.notFoundText}>
      <Link to={getHomePath(language)}>{texts.backHome}</Link>
    </Message>
  )
}
