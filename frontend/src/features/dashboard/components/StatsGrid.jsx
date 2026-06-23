import { formatCurrency } from '../../../utils/formatters'

export function StatsGrid({ expensesCount, totalSpend, budgetAmount, remainingBudget }) {
  const isOverBudget = remainingBudget < 0

  return (
    <section className="stats-grid">
      <div className="panel stat-card stat-card-primary">
        <div className="stat-card-top">
          <span>Total spent</span>
          <span className="stat-pill">This month</span>
        </div>
        <strong>{formatCurrency(totalSpend)}</strong>
        <small>{expensesCount} transactions</small>
      </div>
      <div className="panel stat-card">
        <div className="stat-card-top">
          <span>Monthly budget</span>
          <span className="stat-pill">Target</span>
        </div>
        <strong>{formatCurrency(budgetAmount)}</strong>
        <small>{budgetAmount > 0 ? 'Set for this period' : 'No budget set yet'}</small>
      </div>
      <div className="panel stat-card">
        <div className="stat-card-top">
          <span>Remaining</span>
          <span className={`stat-pill ${isOverBudget ? 'pill-danger' : 'pill-success'}`}>
            {isOverBudget ? 'Over' : 'Safe'}
          </span>
        </div>
        <strong className={remainingBudget >= 0 ? 'positive' : 'negative'}>
          {formatCurrency(remainingBudget)}
        </strong>
        <small>{remainingBudget >= 0 ? 'On track' : 'Needs attention'}</small>
      </div>
    </section>
  )
}
