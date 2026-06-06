import { SpotlightActionData } from '@mantine/spotlight'

export const searchActions: SpotlightActionData[] = [
  { id: 'home', label: 'Home', description: 'Dashboard', onClick: () => window.location.assign('/') },
  { id: 'finances', label: 'Finances', description: 'Budget & expenses', onClick: () => window.location.assign('/finances/') },
  { id: 'finances-transactions', label: 'Transactions', description: 'Finances > Transactions', onClick: () => window.location.assign('/finances/transactions') },
  { id: 'finances-budgets', label: 'Budgets', description: 'Finances > Quarterly budgets', onClick: () => window.location.assign('/finances/budgets') },
]
