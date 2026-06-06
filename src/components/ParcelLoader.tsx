import { LoadingOverlay } from '@mantine/core'
import { useEffect, useRef, useState } from 'react'

interface ParcelLoaderProps {
  entry: string
}

interface ParcelModule {
  bootstrap?: () => Promise<void>
  mount: (container: HTMLElement) => Promise<void>
  unmount: () => Promise<void>
}

export const ParcelLoader = ({ entry }: ParcelLoaderProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const parcelRef = useRef<HTMLDivElement | null>(null)
  const moduleRef = useRef<ParcelModule | null>(null)
  const cssRef = useRef<HTMLLinkElement | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        // Load CSS
        const cssPath = entry.replace(/\/[^/]+\.js$/, '/style.css')
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = cssPath
        document.head.appendChild(link)
        cssRef.current = link

        // Create a dedicated mount point
        const mountPoint = document.createElement('div')
        mountPoint.style.height = '100%'
        containerRef.current?.appendChild(mountPoint)
        parcelRef.current = mountPoint

        const module = await import(/* @vite-ignore */ entry) as ParcelModule
        if (cancelled) return

        moduleRef.current = module

        if (module.bootstrap) {
          await module.bootstrap()
        }

        await module.mount(mountPoint)
        if (!cancelled) setLoading(false)
      } catch (err) {
        console.error('Failed to load parcel:', entry, err)
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
      moduleRef.current?.unmount()
      parcelRef.current?.remove()
      cssRef.current?.remove()
    }
  }, [entry])

  return (
    <div style={{ height: '100%', position: 'relative' }}>
      {loading && <LoadingOverlay visible />}
      <div ref={containerRef} style={{ height: '100%' }} />
    </div>
  )
}
