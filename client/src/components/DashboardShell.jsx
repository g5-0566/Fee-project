import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function DashboardShell({ title, subtitle, links, children, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // On phones the menu is collapsed; close it after navigating.
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="sidebar-top">
          <Logo />
          <button type="button" className="sidebar-toggle" onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen} aria-controls="dashboard-nav" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav className="side-links" id="dashboard-nav">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>{link.icon}{link.label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="header-actions">
            <ThemeToggle />
            <button className="button ghost small" onClick={onLogout}>Logout</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
