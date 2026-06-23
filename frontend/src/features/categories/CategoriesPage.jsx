import { useState } from 'react'

const defaultColor = '#2563eb'

export function CategoriesPage({ categories, onCreateCategory }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(defaultColor)
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setFeedback('Please enter a category name.')
      return
    }

    setIsSubmitting(true)
    setFeedback('')

    try {
      await onCreateCategory({ name: trimmedName, color })
      setName('')
      setColor(defaultColor)
      setFeedback('Category added successfully.')
    } catch (error) {
      setFeedback(error.message || 'Unable to add category.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-stack">
      <section className="page-heading">
        <p className="eyebrow">Categories</p>
        <h1>Spending groups</h1>
      </section>

      <section className="dashboard-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Create</p>
              <h2>New category</h2>
            </div>
          </div>
          <form className="expense-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Category name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (feedback) setFeedback('')
              }}
            />
            <label className="color-field">
              <span style={{ backgroundColor: color }} />
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
              />
            </label>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save category'}
            </button>
            {feedback ? <p className={`form-feedback ${feedback.includes('successfully') ? 'form-feedback-success' : 'form-feedback-error'}`}>{feedback}</p> : null}
          </form>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Total</p>
              <h2>{categories.length} categories</h2>
            </div>
          </div>
          <div className="category-grid">
            {categories.length === 0 ? (
              <div className="empty-state">
                <strong>No categories yet</strong>
                <p>Create your first group to organize expenses.</p>
              </div>
            ) : categories.map((category) => (
              <div className="category-chip" key={category.id}>
                <span style={{ backgroundColor: category.color }} />
                <strong>{category.name}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
