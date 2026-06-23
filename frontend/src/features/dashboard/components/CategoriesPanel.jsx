import { formatCurrency } from '../../../utils/formatters'

export function CategoriesPanel({ categoryTotals = [] }) {
  if (categoryTotals.length === 0) return null

  return (
    <section className="panel categories-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Insights</p>
          <h2>Top categories</h2>
        </div>
      </div>
      <div className="category-list">
        {categoryTotals.map((item) => (
          <div className="category-item" key={item.category__name}>
            <span>{item.category__name}</span>
            <strong>{formatCurrency(item.total)}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}
