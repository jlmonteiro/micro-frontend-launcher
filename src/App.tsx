import { AppShell } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HomePage } from './components/HomePage'
import { Sidebar } from './components/Sidebar'

export const App = () => {
  const [opened, { toggle }] = useDisclosure()
  const isHome = window.location.pathname === '/'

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
