import { useEffect, useState } from 'react'

export interface SearchEntry {
  label: string
  description: string
  href: string
}

export interface AppConfig {
  id: string
  label: string
  icon: string
  href: string
  entry: string
  search?: SearchEntry[]
}

export const useApps = () => {
  const [apps, setApps] = useState<AppConfig[]>([])

  useEffect(() => {
    fetch('/apps.json')
      .then((res) => res.json())
      .then((data) => setApps(data.apps || []))
      .catch(() => setApps([]))
  }, [])

  return apps
}
