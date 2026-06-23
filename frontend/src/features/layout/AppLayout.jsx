const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'budget', label: 'Budget' },
  { id: 'categories', label: 'Categories' },
]

export function AppLayout({ activeView, children, onChangeView, onLogout, username }) {
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark">ET</span>
          <div>
            <strong>Expense Tracker</strong>
            <small>{username || 'Account'}</small>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeView === item.id ? 'active' : ''}
              onClick={() => onChangeView(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className="sidebar-logout" onClick={onLogout} type="button">
          Logout
        </button>
      </aside>

      <div className="content-shell">
        {children}
      </div>
    </div>
  )
}
