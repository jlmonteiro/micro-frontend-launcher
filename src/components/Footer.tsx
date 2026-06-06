import { Group, Text } from '@mantine/core'

const VERSION = '1.0.0'

export const Footer = () => {
  return (
    <Group justify="space-between" px="md" py="xs">
      <Text size="xs" c="dimmed">© 2026 Jorge Monteiro · Apache 2.0</Text>
      <Text size="xs" c="dimmed">v{VERSION}</Text>
    </Group>
  )
}
