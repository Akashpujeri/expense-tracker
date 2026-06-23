import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createCategory,
  createExpense,
  deleteExpense,
  getBudgets,
  getCategories,
  getDashboard,
  getExpenses,
  saveBudget,
} from '../../../api/dashboardApi'
import { getTodayIsoDate } from '../../../utils/formatters'

export function useTrackerData(token) {
  const [dashboardData, setDashboardData] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    if (!token) return

    setLoading(true)
    try {
      const [dashboard, expenseList, categoryList, budgetList] = await Promise.all([
        getDashboard(token),
        getExpenses(token),
        getCategories(token),
        getBudgets(token),
      ])

      setDashboardData(dashboard)
      setExpenses(expenseList)
      setCategories(categoryList)
      setBudgets(budgetList)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const addExpense = async (expense) => {
    await createExpense(token, normalizeExpense(expense))
    await loadData()
  }

  const removeExpense = async (expenseId) => {
    await deleteExpense(token, expenseId)
    await loadData()
  }

  const addCategory = async (category) => {
    await createCategory(token, category)
    await loadData()
  }

  const setBudget = async (amount) => {
    if (!amount || Number(amount) <= 0) {
      throw new Error('Please enter a valid budget amount.')
    }

    await saveBudget(token, {
      amount: Number(amount),
      month: getTodayIsoDate(),
    })
    await loadData()
  }

  const metrics = useMemo(() => {
    const totalSpend = Number(dashboardData?.total_spend || 0)
    const budgetAmount = Number(dashboardData?.budget_amount || 0)
    const remainingBudget = Number(dashboardData?.remaining_budget || 0)
    const budgetProgress = budgetAmount > 0
      ? Math.min(100, Math.max(0, (totalSpend / budgetAmount) * 100))
      : 0

    return {
      totalSpend,
      budgetAmount,
      remainingBudget,
      budgetProgress,
      recentExpenses: dashboardData?.recent_expenses || expenses.slice(0, 5),
      categoryTotals: dashboardData?.category_totals || [],
    }
  }, [dashboardData, expenses])

  return {
    dashboardData,
    expenses,
    categories,
    budgets,
    loading,
    error,
    metrics,
    setError,
    addExpense,
    removeExpense,
    addCategory,
    setBudget,
    refresh: loadData,
  }
}

function normalizeExpense(expense) {
  return {
    name: expense.name,
    description: expense.description || '',
    amount: expense.amount,
    date: expense.date || getTodayIsoDate(),
    payment_method: expense.payment_method || '',
    category: expense.category ? Number(expense.category) : null,
  }
}
