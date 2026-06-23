import { useState } from 'react'
import { AuthPage } from './features/auth/AuthPage'
import { BudgetPage } from './features/budget/BudgetPage'
import { CategoriesPage } from './features/categories/CategoriesPage'
import { ExpensesPage } from './features/expenses/ExpensesPage'
import { HomePage } from './features/home/HomePage'
import { AppLayout } from './features/layout/AppLayout'
import { useTrackerData } from './features/tracker/hooks/useTrackerData'
import { useAuth } from './hooks/useAuth'

function App() {
  const {
    accessToken,
    username,
    isAuthenticated,
    authenticate,
    logout,
  } = useAuth()

  if (!isAuthenticated) {
    return <AuthPage onAuthenticate={authenticate} />
  }

  return (
    <AuthenticatedApp
      token={accessToken}
      username={username}
      onLogout={logout}
    />
  )
}

function AuthenticatedApp({ token, username, onLogout }) {
  const [activeView, setActiveView] = useState('home')
  const {
    categories,
    budgets,
    expenses,
    loading,
    error,
    metrics,
    setError,
    addCategory,
    addExpense,
    removeExpense,
    setBudget,
  } = useTrackerData(token)

  const runAction = async (action) => {
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    }
  }

  const content = {
    home: (
      <HomePage
        categories={categories}
        loading={loading}
        metrics={metrics}
        username={username}
        onCreateExpense={(expense) => runAction(() => addExpense(expense))}
        onSetBudget={(budget) => runAction(() => setBudget(budget))}
      />
    ),
    expenses: (
      <ExpensesPage
        categories={categories}
        expenses={expenses}
        loading={loading}
        onCreateExpense={(expense) => runAction(() => addExpense(expense))}
        onDeleteExpense={(expenseId) => runAction(() => removeExpense(expenseId))}
      />
    ),
    budget: (
      <BudgetPage
        budgets={budgets}
        metrics={metrics}
        onSetBudget={(budget) => runAction(() => setBudget(budget))}
      />
    ),
    categories: (
      <CategoriesPage
        categories={categories}
        onCreateCategory={(category) => runAction(() => addCategory(category))}
      />
    ),
  }

  return (
    <AppLayout
      activeView={activeView}
      onChangeView={setActiveView}
      onLogout={onLogout}
      username={username}
    >
      {content[activeView]}
      {error && <p className="error app-error">{error}</p>}
    </AppLayout>
  )
}

export default App
