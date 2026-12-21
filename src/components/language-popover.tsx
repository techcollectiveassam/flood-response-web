import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/hooks/use-language'
import { languages } from '@/lib/i18n/config'
import type { LanguageCode } from '@/lib/i18n/config'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { Check, Globe } from 'lucide-react'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'

const languageLabelKeys: Record<LanguageCode, TranslationKey> = {
  en: 'language.english',
  as: 'language.assamese',
  hi: 'language.hindi',
  bn: 'language.bengali',
}

type LanguagePopoverProps = {
  className?: string
  onSelect?: () => void
}

export function LanguagePopover({ className, onSelect }: LanguagePopoverProps) {
  const { t } = useTranslation()
  const { language: activeLanguage, setLanguage } = useLanguage()
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent bg-clip-padding px-2.5 py-1.5 text-sm font-medium text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 hover:bg-muted min-w-[7rem]",
          className,
        )}
      >
        {t(languageLabelKeys[activeLanguage])}
        <Globe className="size-4 shrink-0" aria-hidden="true" />
      </PopoverTrigger>

      <PopoverContent>
        {languages.map((language) => (
          <button
            key={language}
            type="button"
            onClick={() => {
              void setLanguage(language)
              setOpen(false)
              onSelect?.()
            }}
            className={cn(
              "w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              activeLanguage === language
                ? "bg-muted font-semibold text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t(languageLabelKeys[language])}
            {activeLanguage === language && (
              <Check className="size-4 ms-auto text-primary" aria-hidden="true" />
            )}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}
