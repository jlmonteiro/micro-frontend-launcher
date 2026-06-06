import { NavLink, Stack } from '@mantine/core'
import { IconHome, IconWallet } from '@tabler/icons-react'

const apps = [
  { label: 'Home', icon: IconHome, href: '/' },
  { label: 'Finances', icon: IconWallet, href: '/finances/' },
]

export const Sidebar = () => {
  const currentPath = window.location.pathname

  return (
    <Stack gap={0} p="xs">
      {apps.map((app) => (
        <NavLink
          key={app.label}
          label={app.label}
          leftSection={<app.icon size={20} />}
          active={app.href === '/' ? currentPath === '/' : currentPath.startsWith(app.href)}
          href={app.href}
        />
      ))}
    </Stack>
  )
}
