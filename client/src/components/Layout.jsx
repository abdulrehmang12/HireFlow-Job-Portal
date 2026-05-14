import { BriefcaseBusiness, FileText, Heart, LogOut, Plus, Search, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export default function Layout() {
  const { user, logout } = useAuthStore();

  function handleLogout() {
    logout();
    window.location.assign('/');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/">
          <span className="brand-mark">H</span>
          <span>
            <strong>HireFlow</strong>
            <small>Job board and ATS</small>
          </span>
        </NavLink>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/">
            <Search size={17} /> Jobs
          </NavLink>
          {user?.role === 'seeker' && (
            <>
              <NavLink to="/applications">
                <FileText size={17} /> Applications
              </NavLink>
              <NavLink to="/saved">
                <Heart size={17} /> Saved
              </NavLink>
            </>
          )}
          {user?.role === 'employer' && (
            <>
              <NavLink to="/employer">
                <BriefcaseBusiness size={17} /> Dashboard
              </NavLink>
              <NavLink to="/employer/jobs/new">
                <Plus size={17} /> Post Job
              </NavLink>
            </>
          )}
        </nav>

        <div className="account-actions">
          {user ? (
            <>
              <span className="user-pill">
                <UserRound size={16} />
                {user.name}
              </span>
              <button className="icon-button" type="button" onClick={handleLogout} aria-label="Log out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <NavLink className="button ghost" to="/login">
                Sign in
              </NavLink>
              <NavLink className="button primary" to="/register">
                Create account
              </NavLink>
            </>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
