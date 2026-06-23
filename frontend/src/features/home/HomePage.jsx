import { BudgetPanel } from '../dashboard/components/BudgetPanel'
import { CategoriesPanel } from '../dashboard/components/CategoriesPanel'
import { DashboardHero } from '../dashboard/components/DashboardHero'
import { ExpenseForm } from '../dashboard/components/ExpenseForm'
import { RecentExpenses } from '../dashboard/components/RecentExpenses'
import { StatsGrid } from '../dashboard/components/StatsGrid'
import { formatCurrency } from '../../utils/formatters'

export function HomePage({
  categories,
  loading,
  metrics,
  username,
  onCreateExpense,
  onSetBudget,
}) {
  const budgetSummary = metrics.budgetAmount > 0
    ? metrics.remainingBudget >= 0
      ? `${formatCurrency(metrics.remainingBudget)} left in your monthly budget`
      : `${formatCurrency(Math.abs(metrics.remainingBudget))} over your monthly budget`
    : 'Set a monthly budget to track your spending better'

  return (
    <main className="dashboard-shell">
      <DashboardHero username={username} summary={budgetSummary} />
      <StatsGrid
        expensesCount={metrics.recentExpenses.length}
        totalSpend={metrics.totalSpend}
        budgetAmount={metrics.budgetAmount}
        remainingBudget={metrics.remainingBudget}
      />
      <section className="dashboard-layout">
        <ExpenseForm categories={categories} onSubmit={onCreateExpense} />
        <BudgetPanel
          budgetProgress={metrics.budgetProgress}
          totalSpend={metrics.totalSpend}
          budgetAmount={metrics.budgetAmount}
          onSubmit={onSetBudget}
        />
      </section>
      <RecentExpenses expenses={metrics.recentExpenses} loading={loading} />
      <CategoriesPanel categoryTotals={metrics.categoryTotals} />
    </main>
  )
}
