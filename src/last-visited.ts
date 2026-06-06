const STORAGE_KEY = 'mlc-last-route'

const knownRoutes = ['/', '/finances/']

export const saveLastRoute = (path: string) => {
  if (path !== '/') {
    localStorage.setItem(STORAGE_KEY, path)
  }
}

export const getLastRoute = (): string | null => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && knownRoutes.some((r) => saved.startsWith(r) && r !== '/')) {
    return saved
  }
  return null
}
