import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AppLayout({ children }) {
  const { user, signOut } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar app-topbar">
        <Link className="brand" to="/">AccessPulse</Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/reports">My reports</NavLink>
          <NavLink className="nav-create" to="/reports/new">+ New report</NavLink>
          {user?.role === "admin" && <NavLink to="/admin/reports">Admin</NavLink>}
        </nav>
        <div className="account-menu">
          <span className="account-name">{user?.name}</span>
          <button className="button button-quiet" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
