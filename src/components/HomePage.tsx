import { Text, Title } from '@mantine/core'

export const HomePage = () => {
  return (
    <>
      <Title order={2}>Dashboard</Title>
      <Text c="dimmed" mt="xs">
        Overview of your applications. Widgets and summaries from connected services will appear here.
      </Text>
    </>
  )
}
