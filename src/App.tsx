import { AppShell } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Spotlight, SpotlightActionData } from '@mantine/spotlight'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HomePage } from './components/HomePage'
import { ParcelLoader } from './components/ParcelLoader'
import { Sidebar } from './components/Sidebar'
import { useApps } from './hooks/useApps'

export const App = () => {
  const [opened, { toggle }] = useDisclosure()
  const apps = useApps()
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const isHome = currentPath === '/'

  const activeApp = apps.find((app) => currentPath.startsWith(app.href))

  const navigate = useCallback((href: string) => {
    window.history.pushState({}, '', href)
    setCurrentPath(href)
  }, [])

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const searchActions: SpotlightActionData[] = useMemo(() => {
    const actions: SpotlightActionData[] = [
      { id: 'home', label: 'Home', description: 'Dashboard', onClick: () => navigate('/') },
    ]
    for (const app of apps) {
      if (app.search) {
        for (const entry of app.search) {
          actions.push({
            id: `${app.id}-${entry.label}`,
            label: entry.label,
            description: entry.description,
            onClick: () => navigate(entry.href),
          })
        }
      } else {
        actions.push({
          id: app.id,
          label: app.label,
          description: app.label,
          onClick: () => navigate(app.href),
        })
      }
    }
    return actions
  }, [apps, navigate])

  return (
    <AppShell
      header={{ height: 60 }}
      footer={{ height: 40 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Header opened={opened} toggle={toggle} />
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar apps={apps} currentPath={currentPath} onNavigate={navigate} />
      </AppShell.Navbar>

      <AppShell.Main>
        {isHome && <HomePage />}
        {activeApp && <ParcelLoader entry={activeApp.entry} />}
        {!isHome && !activeApp && apps.length > 0 && <div>Page not found</div>}
      </AppShell.Main>

      <AppShell.Footer>
        <Footer />
      </AppShell.Footer>

      <Spotlight
        actions={searchActions}
        shortcut={['mod + K']}
        nothingFound="No results found"
        highlightQuery
        searchProps={{ placeholder: 'Search applications and modules...' }}
      />
    </AppShell>
  )
}
