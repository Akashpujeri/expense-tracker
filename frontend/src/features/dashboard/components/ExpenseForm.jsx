import { useState } from 'react'

const initialExpense = {
  name: '',
  amount: '',
  date: '',
  category: '',
  payment_method: '',
  description: '',
}

export function ExpenseForm({ categories = [], onSubmit }) {
  const [expense, setExpense] = useState(initialExpense)

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit(expense)
    setExpense(initialExpense)
  }

  const updateExpense = (field, value) => {
    setExpense((currentExpense) => ({ ...currentExpense, [field]: value }))
  }

  return (
    <div className="panel form-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Quick add</p>
          <h2>Add expense</h2>
        </div>
      </div>
      <form className="expense-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Expense name"
          value={expense.name}
          onChange={(event) => updateExpense('name', event.target.value)}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount"
          value={expense.amount}
          onChange={(event) => updateExpense('amount', event.target.value)}
        />
        <input
          type="date"
          value={expense.date}
          onChange={(event) => updateExpense('date', event.target.value)}
        />
        <select
          value={expense.category}
          onChange={(event) => updateExpense('category', event.target.value)}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Payment method"
          value={expense.payment_method}
          onChange={(event) => updateExpense('payment_method', event.target.value)}
        />
        <textarea
          placeholder="Description"
          value={expense.description}
          onChange={(event) => updateExpense('description', event.target.value)}
        />
        <button type="submit">Save expense</button>
      </form>
    </div>
  )
}
