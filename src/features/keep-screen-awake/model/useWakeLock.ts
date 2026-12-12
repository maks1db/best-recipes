import { useCallback, useEffect, useRef, useState } from 'react'

export function useWakeLock() {
  const supported = 'wakeLock' in navigator
  const [enabled, setEnabled] = useState(false)
  const [failed, setFailed] = useState(false)
  const enabledRef = useRef(false)
  const sentinelRef = useRef<WakeLockSentinel | null>(null)

  const request = useCallback(async () => {
    if (!enabledRef.current || document.visibilityState !== 'visible') return

    try {
      const sentinel = await navigator.wakeLock.request('screen')
      if (!enabledRef.current) {
        await sentinel.release().catch(() => undefined)
        return
      }

      sentinelRef.current = sentinel
      setFailed(false)
      sentinel.addEventListener(
        'release',
        () => {
          if (sentinelRef.current !== sentinel) return
          sentinelRef.current = null
          if (document.visibilityState === 'visible') {
            enabledRef.current = false
            setEnabled(false)
            setFailed(true)
          }
        },
        { once: true },
      )
    } catch {
      if (!enabledRef.current) return
      enabledRef.current = false
      setEnabled(false)
      setFailed(true)
    }
  }, [])

  const toggle = useCallback(async () => {
    if (enabledRef.current) {
      enabledRef.current = false
      setEnabled(false)
      setFailed(false)
      const sentinel = sentinelRef.current
      sentinelRef.current = null
      if (sentinel && !sentinel.released) await sentinel.release().catch(() => undefined)
      return
    }

    enabledRef.current = true
    setEnabled(true)
    setFailed(false)
    await request()
  }, [request])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabledRef.current && !sentinelRef.current) {
        void request()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      enabledRef.current = false
      const sentinel = sentinelRef.current
      sentinelRef.current = null
      if (sentinel && !sentinel.released) void sentinel.release().catch(() => undefined)
    }
  }, [request])

  return { enabled, failed, supported, toggle }
}
