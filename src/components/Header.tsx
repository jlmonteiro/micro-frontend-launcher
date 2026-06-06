import {
  ActionIcon,
  Avatar,
  Burger,
  Group,
  Kbd,
  Menu,
  Text,
  TextInput,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { spotlight } from '@mantine/spotlight'
import { IconHome, IconLogout, IconMoon, IconSearch, IconSun } from '@tabler/icons-react'
import { useUserInfo } from '../hooks/useUserInfo'

interface HeaderProps {
  opened: boolean
  toggle: () => void
}

export const Header = ({ opened, toggle }: HeaderProps) => {
  const { setColorScheme } = useMantineColorScheme()
  const computedColorScheme = useComputedColorScheme('light')
  const user = useUserInfo()

  const toggleColorScheme = () => {
    setColorScheme(computedColorScheme === 'dark' ? 'light' : 'dark')
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <Group h="100%" px="md" justify="space-between">
      <Group>
        <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
        <IconHome size={24} />
        <Text size="lg" fw={700}>monteiro.net</Text>
      </Group>

      <TextInput
        placeholder="Search..."
        leftSection={<IconSearch size={16} />}
        rightSection={<Kbd size="xs">⌘K</Kbd>}
        onClick={() => spotlight.open()}
        readOnly
        style={{ cursor: 'pointer', width: 300 }}
        visibleFrom="sm"
      />

      <Group gap="sm">
        <ActionIcon
          variant="default"
          size="lg"
          onClick={toggleColorScheme}
          aria-label="Toggle color scheme"
        >
          {computedColorScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
        </ActionIcon>

        <Menu shadow="md" width={250} position="bottom-end">
          <Menu.Target>
            <UnstyledButton>
              <Group gap="xs">
                <Avatar src={user.picture} radius="xl" size="sm">
                  {initials}
                </Avatar>
                <Text size="sm" visibleFrom="sm">{user.name}</Text>
              </Group>
            </UnstyledButton>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>
              <Group gap="sm">
                <Avatar src={user.picture} radius="xl" size="md">
                  {initials}
                </Avatar>
                <div>
                  <Text size="sm" fw={500}>{user.name}</Text>
                  <Text size="xs" c="dimmed">{user.email}</Text>
                </div>
              </Group>
            </Menu.Label>
            <Menu.Divider />
            <Menu.Item
              leftSection={<IconLogout size={14} />}
              component="a"
              href="/oauth2/sign_out"
            >
              Logout
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>
    </Group>
  )
}
