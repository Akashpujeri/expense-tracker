import { apiRequest } from './http'

export function getDashboard(token) {
  return apiRequest('/dashboard/', {
    token,
    fallbackError: 'Unable to load dashboard data',
  })
}

export function getExpenses(token) {
  return apiRequest('/expenses/', {
    token,
    fallbackError: 'Unable to load expenses',
  })
}

export function createExpense(token, expense) {
  return apiRequest('/expenses/', {
    method: 'POST',
    token,
    body: JSON.stringify(expense),
    fallbackError: 'Could not create expense',
  })
}

export function deleteExpense(token, expenseId) {
  return apiRequest(`/expenses/${expenseId}/`, {
    method: 'DELETE',
    token,
    fallbackError: 'Could not delete expense',
  })
}

export function getBudgets(token) {
  return apiRequest('/budgets/', {
    token,
    fallbackError: 'Unable to load budgets',
  })
}

export function saveBudget(token, budget) {
  return apiRequest('/budgets/', {
    method: 'POST',
    token,
    body: JSON.stringify(budget),
    fallbackError: 'Could not save budget',
  })
}

export function getCategories(token) {
  return apiRequest('/categories/', {
    token,
    fallbackError: 'Unable to load categories',
  })
}

export function createCategory(token, category) {
  return apiRequest('/categories/', {
    method: 'POST',
    token,
    body: JSON.stringify(category),
    fallbackError: 'Could not create category',
  })
}
