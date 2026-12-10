import type { ReactNode } from 'react'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { MobileReportProgress } from '../components/report/flow/mobile-report-progress'
import type { ReportStepNumber } from '../utils/report-steps'

type MobileReportStepLayoutProps = {
  currentStep: ReportStepNumber
  children: ReactNode
}

export function MobileReportStepLayout({
  currentStep,
  children,
}: MobileReportStepLayoutProps) {
  const { language } = useLanguage()

  return (
    <div className="mx-auto w-full max-w-md">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'affectedArea.breadcrumb.reportFloodedArea' },
        ]}
      />
      <div className="mt-4">
        <MobileReportProgress currentStep={currentStep} />
      </div>
      {children}
    </div>
  )
}
