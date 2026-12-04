import { BookOpen, Bookmark, LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken } from "../api/client";
import { DemoTitle } from "./DemoTitle";

export function AppShell() {
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <DemoTitle />
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/posts" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <BookOpen size={16} aria-hidden="true" />
            <span>Explore posts</span>
          </NavLink>
          <NavLink to="/collections" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <Bookmark size={16} aria-hidden="true" />
            <span>My collections</span>
          </NavLink>
        </nav>
        <button className="button button-quiet logout-button" type="button" onClick={logout}>
          <LogOut size={16} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </header>
      <main className="page-container">
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>Independent frontend demo · Not affiliated with Zyaku</span>
      </footer>
    </div>
  );
}
