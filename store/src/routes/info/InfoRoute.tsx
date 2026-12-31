import { useLayoutEffect } from 'react'
import { useLoaderData } from 'react-router'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { infoTexts } from '../../i18n/info.ts'
import type { InfoPage } from '../../i18n/info.ts'
import styles from './InfoRoute.module.css'
import type { infoLoader } from './loader.ts'
import { ShopDetails } from './ShopDetails.tsx'

/** A page to read: delivery and returns, privacy, or how to reach the shop. */
export function InfoRoute({ page }: { page: InfoPage }) {
  const settings = useLoaderData<typeof infoLoader>()
  const { language } = useLanguage()
  // The links to this page are at the bottom of the others, and it is read from the top
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const { title, intro, sections } = infoTexts[language][page]

  return (
    <article className={styles.page}>
      <h1>{title}</h1>
      <p>{intro}</p>
      {page !== 'privacy' && <ShopDetails settings={settings} />}
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}
    </article>
  )
}
