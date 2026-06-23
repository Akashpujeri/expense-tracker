import { useState } from 'react'
import { formatCurrency } from '../../../utils/formatters'

export function BudgetPanel({ budgetProgress, totalSpend, budgetAmount, onSubmit }) {
  const [budget, setBudget] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit(budget)
    setBudget('')
  }

  return (
    <div className="panel budget-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Budget</p>
          <h2>Monthly progress</h2>
        </div>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${budgetProgress}%` }} />
      </div>
      <div className="budget-meta">
        <span>{budgetProgress.toFixed(0)}% used</span>
        <span>{formatCurrency(totalSpend)} / {formatCurrency(budgetAmount)}</span>
      </div>
      <form className="budget-form" onSubmit={handleSubmit}>
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="Set monthly budget"
          value={budget}
          onChange={(event) => setBudget(event.target.value)}
        />
        <button type="submit">Save budget</button>
      </form>
    </div>
  )
}
