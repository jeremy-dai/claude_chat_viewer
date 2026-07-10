import { NavLink, Outlet } from "react-router-dom";
import SearchBar from "./SearchBar.jsx";

const links = [
  { to: "/", label: "Overview", end: true },
  { to: "/chats", label: "Chats" },
  { to: "/memory", label: "Memory" },
  { to: "/projects", label: "Projects" },
];

export default function Layout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-title">Claude Chat Explorer</div>
          <div className="brand-subtitle">Local export visualizer</div>
        </div>
        <nav className="nav-list">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        <SearchBar />
        <Outlet />
      </main>
    </div>
  );
}
