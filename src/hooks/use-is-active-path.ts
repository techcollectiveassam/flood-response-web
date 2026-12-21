import { matchPath, useLocation } from 'react-router'
import { useLanguage } from '@/hooks/use-language'
import { stripLocalePrefix } from '@/lib/i18n/locale-segment'

export function useIsActiveAnyPath(paths: readonly string[]): boolean {
  const { language } = useLanguage()
  const { pathname } = useLocation()

  const localizedPathname = stripLocalePrefix(pathname, language) || '/'

  return paths.some(
    (to) =>
      to !== '#' &&
      matchPath({ path: to, end: to === '/' }, localizedPathname) !== null,
  )
}

export function useIsActivePath(to: string): boolean {
  return useIsActiveAnyPath([to])
}
