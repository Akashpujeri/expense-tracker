import { getTodayLabel } from '../../../utils/formatters'

export function DashboardHero({ username, onLogout, summary }) {
  return (
    <section className="panel dashboard-hero">
      <div className="dashboard-hero-content">
        <p className="eyebrow">Overview</p>
        <h1>Welcome back, {username || 'there'}</h1>
        <div className="dashboard-meta">
          <span className="dashboard-date">{getTodayLabel()}</span>
          {summary ? <span className="dashboard-summary">{summary}</span> : null}
        </div>
      </div>
      {onLogout && <button className="logout-btn" onClick={onLogout}>Logout</button>}
    </section>
  )
}
