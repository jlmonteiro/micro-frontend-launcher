import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import { Spotlight } from '@mantine/spotlight'
import '@mantine/spotlight/styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { searchActions } from './search-actions'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider defaultColorScheme="auto">
      <App />
      <Spotlight
        actions={searchActions}
        shortcut={['mod + K']}
        nothingFound="No results found"
        highlightQuery
        searchProps={{ placeholder: 'Search applications and modules...' }}
      />
    </MantineProvider>
  </StrictMode>,
)
