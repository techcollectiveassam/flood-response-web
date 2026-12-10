import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { TranslationKey } from '@/lib/i18n/catalog'

type BreadcrumbItem = {
  labelKey: TranslationKey
  to?: string
}

type BreadcrumbProps = {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  const { t } = useTranslation()

  if (items.length === 0) {
    return null
  }

  return (
    <nav aria-label={t('affectedArea.breadcrumb.label')}>
      <ol className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <Fragment key={item.labelKey}>
              {index > 0 ? <li aria-hidden="true">/</li> : null}
              <li>
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {t(item.labelKey)}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={isLast ? 'font-medium text-foreground' : undefined}
                  >
                    {t(item.labelKey)}
                  </span>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
