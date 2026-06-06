import { NavLink, Stack } from '@mantine/core'
import {
  IconHome,
  IconWallet,
  IconSettings,
  IconUsers,
  IconCalendar,
  IconBuildingBank,
} from '@tabler/icons-react'
import { AppConfig } from '../hooks/useApps'

const iconMap: Record<string, typeof IconHome> = {
  home: IconHome,
  wallet: IconWallet,
  settings: IconSettings,
  users: IconUsers,
  calendar: IconCalendar,
  bank: IconBuildingBank,
}

interface SidebarProps {
  apps: AppConfig[]
  currentPath: string
  onNavigate: (href: string) => void
}

export const Sidebar = ({ apps, currentPath, onNavigate }: SidebarProps) => {
  return (
    <Stack gap={0} p="xs">
      <NavLink
        label="Home"
        leftSection={<IconHome size={20} />}
        active={currentPath === '/'}
        onClick={(e) => { e.preventDefault(); onNavigate('/') }}
      />
      {apps.map((app) => {
        const Icon = iconMap[app.icon] || IconSettings
        return (
          <NavLink
            key={app.id}
            label={app.label}
            leftSection={<Icon size={20} />}
            active={currentPath.startsWith(app.href)}
            onClick={(e) => { e.preventDefault(); onNavigate(app.href) }}
          />
        )
      })}
    </Stack>
  )
}
