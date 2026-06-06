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

interface HeaderProps {
  opened: boolean
  toggle: () => void
}

export const Header = ({ opened, toggle }: HeaderProps) => {
  const { setColorScheme } = useMantineColorScheme()
  const computedColorScheme = useComputedColorScheme('light')

  const toggleColorScheme = () => {
    setColorScheme(computedColorScheme === 'dark' ? 'light' : 'dark')
  }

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

        <Menu shadow="md" width={200} position="bottom-end">
          <Menu.Target>
            <UnstyledButton>
              <Group gap="xs">
                <Avatar radius="xl" size="sm" />
                <Text size="sm">User</Text>
              </Group>
            </UnstyledButton>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>Account</Menu.Label>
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
