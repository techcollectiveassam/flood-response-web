import { MapPin } from 'lucide-react'

type ReliefMapPreviewProps = {
  captured?: boolean
}

export function ReliefMapPreview({
  captured = false,
}: ReliefMapPreviewProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center border-b border-border-subtle bg-muted/30 bg-[linear-gradient(to_right,var(--border-subtle)_1px,transparent_1px),linear-gradient(to_bottom,var(--border-subtle)_1px,transparent_1px)] bg-[size:24px_24px]"
    >
      {captured && (
        <span className="relative flex size-10 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20 motion-reduce:animate-none" />
          <span className="relative flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-md">
            <MapPin className="size-4" aria-hidden="true" />
          </span>
        </span>
      )}
    </div>
  )
}
