import { useCallback, useState } from 'react'
import type { ReliefDeliveryPoint } from '../types/relief-request-draft'

export type GeolocationErrorCode =
  | 'unsupported'
  | 'denied'
  | 'timeout'
  | 'unavailable'

export function useGeolocationCapture() {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<GeolocationErrorCode | null>(null)

  const capture = useCallback(
    (onSuccess: (point: ReliefDeliveryPoint) => void) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        setError('unsupported')
        return
      }

      setError(null)
      setIsLocating(true)

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          onSuccess({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: Number.isFinite(coords.accuracy) ? coords.accuracy : null,
          })
          setIsLocating(false)
        },
        (positionError) => {
          setIsLocating(false)
          setError(
            positionError.code === 1
              ? 'denied'
              : positionError.code === 3
                ? 'timeout'
                : 'unavailable',
          )
        },
        {
          enableHighAccuracy: true,
          timeout: 10_000,
          maximumAge: 0,
        },
      )
    },
    [],
  )

  const clearError = useCallback(() => setError(null), [])

  return {
    isLocating,
    error,
    capture,
    clearError,
  }
}
