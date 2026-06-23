export function formatCurrency(value) {
  return `$${Number(value || 0).toFixed(2)}`
}

export function getTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}
