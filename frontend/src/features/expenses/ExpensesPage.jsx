import { ExpenseForm } from '../dashboard/components/ExpenseForm'
import { formatCurrency } from '../../utils/formatters'

export function ExpensesPage({ categories, expenses, loading, onCreateExpense, onDeleteExpense }) {
  return (
    <main className="page-stack">
      <section className="page-heading">
        <p className="eyebrow">Expenses</p>
        <h1>Transactions</h1>
      </section>

      <section className="dashboard-layout">
        <ExpenseForm categories={categories} onSubmit={onCreateExpense} />

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Total</p>
              <h2>{expenses.length} records</h2>
            </div>
          </div>
          <div className="mini-summary">
            <strong>{formatCurrency(expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0))}</strong>
            <span>All tracked expenses</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">History</p>
            <h2>All expenses</h2>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <div className="empty-state">No expenses added yet.</div>
        ) : (
          <div className="data-table">
            {expenses.map((expense) => (
              <div className="data-row" key={expense.id}>
                <div>
                  <strong>{expense.name}</strong>
                  <span>{expense.date} {expense.payment_method ? `- ${expense.payment_method}` : ''}</span>
                </div>
                <span>{getCategoryName(categories, expense.category)}</span>
                <strong>{formatCurrency(expense.amount)}</strong>
                <button className="text-danger" onClick={() => onDeleteExpense(expense.id)} type="button">
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function getCategoryName(categories, categoryId) {
  return categories.find((category) => category.id === categoryId)?.name || 'Uncategorized'
}
