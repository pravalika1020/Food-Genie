import { NavLink } from "react-router-dom";

const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: "▦",
  },
  {
    label: "Users",
    path: "/users",
    icon: "◉",
  },
  {
    label: "Restaurants",
    path: "/restaurants",
    icon: "▤",
  },
  {
    label: "Orders",
    path: "/orders",
    icon: "🛒",
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: "▥",
  },
];

const Sidebar = () => {
  return (
    <aside className="cc-sidebar">
      <div className="cc-sidebar-brand">
        <div className="cc-sidebar-logo">C</div>

        <div>
          <h1>CraveCraft</h1>
          <span>Admin Panel</span>
        </div>
      </div>

      <nav className="cc-sidebar-nav" aria-label="Admin navigation">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              [
                "cc-sidebar-link",
                isActive ? "cc-sidebar-link-active" : "",
              ]
                .filter(Boolean)
                .join(" ")
            }
          >
            <span className="cc-sidebar-icon" aria-hidden="true">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="cc-sidebar-footer">
        <p>CraveCraft Admin</p>
        <span>v1.0.0</span>
      </div>
    </aside>
  );
};

export default Sidebar;