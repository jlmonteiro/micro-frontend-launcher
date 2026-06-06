import { AppShell } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useEffect } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HomePage } from './components/HomePage'
import { Sidebar } from './components/Sidebar'
import { getLastRoute, saveLastRoute } from './last-visited'

export const App = () => {
  const [opened, { toggle }] = useDisclosure()
  const currentPath = window.location.pathname
  const isHome = currentPath === '/'

  useEffect(() => {
    saveLastRoute(currentPath)
  }, [currentPath])

  useEffect(() => {
    if (isHome) {
      const lastRoute = getLastRoute()
      if (lastRoute) {
        window.location.assign(lastRoute)
      }
    }
  }, [isHome])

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
        <Sidebar />
      </AppShell.Navbar>

      <AppShell.Main>
        {isHome ? <HomePage /> : <div id="micro-lc-content" style={{ height: '100%' }} />}
      </AppShell.Main>

      <AppShell.Footer>
        <Footer />
      </AppShell.Footer>
    </AppShell>
  )
}
