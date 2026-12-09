import { useEffect, useRef, useState } from 'react'
import { getErrorMessage, isRequestCancelled } from '../utils/api_error'

export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string; error: unknown }

type SettledState<T> = { key: string } & Exclude<RequestState<T>, { status: 'loading' }>

/**
 * Jalankan request setiap key berubah. Status loading diturunkan dari key,
 * jadi tidak perlu setState sinkron di dalam effect. Ubah key untuk memuat ulang.
 */
export function useRequest<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
): RequestState<T> {
  const [settled, setSettled] = useState<SettledState<T> | null>(null)

  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    const controller = new AbortController()

    fetcherRef
      .current(controller.signal)
      .then((data) => setSettled({ key, status: 'success', data }))
      .catch((error: unknown) => {
        if (!isRequestCancelled(error)) {
          setSettled({ key, status: 'error', message: getErrorMessage(error), error })
        }
      })

    return () => controller.abort()
  }, [key])

  if (!settled || settled.key !== key) {
    return { status: 'loading' }
  }
  return settled
}
