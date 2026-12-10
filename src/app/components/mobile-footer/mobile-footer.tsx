import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '@/components/language-switcher'
import type { TranslationKey } from '@/lib/i18n/catalog'

type MobileFooterLink = {
  labelKey: TranslationKey
  to: string
}

const mobileFooterPolicyLinks: MobileFooterLink[] = [
  {
    labelKey: 'footer.privacyPolicy',
    to: '#',
  },
  {
    labelKey: 'footer.crisisDataTerms',
    to: '#',
  },
]

export function MobileFooter() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mt-5 flex flex-col gap-3  border-border-subtle pt-1">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 rounded-md text-xs font-medium text-foreground transition-colors hover:text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              <span>{t('footer.verificationTitle')}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform group-open:rotate-180"
              />
            </summary>

            <div className="flex flex-col gap-3 pb-2 pt-1">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t('footer.description')}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t('footer.verificationBody')}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t('footer.privacyNotice')}
              </p>
            </div>
          </details>

          <LanguageSwitcher />

          <nav aria-label={t('footer.legalLabel')}>
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {mobileFooterPolicyLinks.map((link) => (
                <li key={link.labelKey}>
                  <a
                    href={link.to}
                    className="inline-flex min-h-11 items-center text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {t(link.labelKey)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <p className="text-center text-[10px] leading-relaxed text-muted-foreground">
            {t('footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  )
}
