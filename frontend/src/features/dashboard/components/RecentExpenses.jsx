import { formatCurrency } from '../../../utils/formatters'

export function RecentExpenses({ expenses, loading }) {
  return (
    <section className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Recent expenses</h2>
        </div>
      </div>
      {loading ? (
        <p className="muted">Loading expenses...</p>
      ) : expenses.length === 0 ? (
        <div className="empty-state">No expenses added yet.</div>
      ) : (
        <div className="expense-table">
          {expenses.map((expense) => (
            <div className="expense-row" key={expense.id}>
              <div>
                <strong>{expense.name}</strong>
                <span>{expense.date}</span>
              </div>
              <strong>{formatCurrency(expense.amount)}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
