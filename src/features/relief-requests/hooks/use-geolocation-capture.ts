import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReliefDeliveryPoint } from '../types/relief-request-draft'

export type GeolocationErrorCode =
  | 'unsupported'
  | 'denied'
  | 'timeout'
  | 'unavailable'

export type GeolocationCapture = {
  isLocating: boolean
  error: GeolocationErrorCode | null
  capture: (onSuccess: (point: ReliefDeliveryPoint) => void) => void
  cancel: () => void
  clearError: () => void
}

export function useGeolocationCapture(): GeolocationCapture {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<GeolocationErrorCode | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    return () => {
      requestIdRef.current += 1
    }
  }, [])

  const capture = useCallback(
    (onSuccess: (point: ReliefDeliveryPoint) => void) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        requestIdRef.current += 1
        setIsLocating(false)
        setError('unsupported')
        return
      }

      const requestId = requestIdRef.current + 1
      requestIdRef.current = requestId
      setError(null)
      setIsLocating(true)

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (requestId !== requestIdRef.current) {
            return
          }

          onSuccess({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: Number.isFinite(coords.accuracy) ? coords.accuracy : null,
          })
          setIsLocating(false)
        },
        (positionError) => {
          if (requestId !== requestIdRef.current) {
            return
          }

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

  const cancel = useCallback(() => {
    requestIdRef.current += 1
    setIsLocating(false)
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return {
    isLocating,
    error,
    capture,
    cancel,
    clearError,
  }
}
