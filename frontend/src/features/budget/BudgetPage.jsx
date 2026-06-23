import { BudgetPanel } from '../dashboard/components/BudgetPanel'
import { formatCurrency } from '../../utils/formatters'

export function BudgetPage({ budgets, metrics, onSetBudget }) {
  return (
    <main className="page-stack">
      <section className="page-heading">
        <p className="eyebrow">Budget</p>
        <h1>Monthly plan</h1>
      </section>

      <section className="dashboard-layout">
        <BudgetPanel
          budgetProgress={metrics.budgetProgress}
          totalSpend={metrics.totalSpend}
          budgetAmount={metrics.budgetAmount}
          onSubmit={onSetBudget}
        />

        <div className="panel stat-card">
          <div className="stat-card-top">
            <span>Remaining</span>
            <span className={`stat-pill ${metrics.remainingBudget < 0 ? 'pill-danger' : 'pill-success'}`}>
              {metrics.remainingBudget < 0 ? 'Over' : 'On track'}
            </span>
          </div>
          <strong className={metrics.remainingBudget >= 0 ? 'positive' : 'negative'}>
            {formatCurrency(metrics.remainingBudget)}
          </strong>
          <small>{formatCurrency(metrics.totalSpend)} spent this month</small>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">History</p>
            <h2>Budget records</h2>
          </div>
        </div>

        {budgets.length === 0 ? (
          <div className="empty-state">No budget records yet.</div>
        ) : (
          <div className="data-table compact-table">
            {budgets.map((budget) => (
              <div className="data-row" key={budget.id}>
                <div>
                  <strong>{formatMonth(budget.month)}</strong>
                  <span>{budget.month}</span>
                </div>
                <strong>{formatCurrency(budget.amount)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function formatMonth(value) {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}
