import React from "react";

const DEFAULT_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: "⌂" },
  { label: "Orders", path: "/orders", icon: "▣" },
  { label: "Menu", path: "/menu", icon: "☷" },
  { label: "Categories", path: "/categories", icon: "◈" },
  { label: "Offers", path: "/offers", icon: "%" },
  { label: "Reviews", path: "/reviews", icon: "★" },
  { label: "Analytics", path: "/analytics", icon: "▥" },
  { label: "Profile", path: "/profile", icon: "◯" },
  { label: "Settings", path: "/settings", icon: "⚙" },
];

function Sidebar({
  items = DEFAULT_ITEMS,
  activePath,
  onNavigate,
  restaurantName = "CraveCraft",
  restaurantLogo = null,
  isOpen = true,
  onClose,
  collapsed = false,
}) {
  const currentPath =
    activePath || window.location.pathname;

  const handleNavigate = (item) => {
    if (item.disabled) return;

    if (onNavigate) {
      onNavigate(item);
      return;
    }

    if (item.path) {
      window.location.href = item.path;
    }
  };

  return (
    <aside
      className={[
        "common-sidebar",
        isOpen ? "common-sidebar--open" : "common-sidebar--closed",
        collapsed ? "common-sidebar--collapsed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="common-sidebar__header">
        <div className="common-sidebar__brand">
          {restaurantLogo ? (
            <img
              src={restaurantLogo}
              alt={restaurantName}
              className="common-sidebar__logo"
            />
          ) : (
            <div className="common-sidebar__logo-placeholder">
              C
            </div>
          )}

          {!collapsed && (
            <div className="common-sidebar__brand-text">
              <strong>CraveCraft</strong>
              <span>{restaurantName}</span>
            </div>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            className="common-sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        )}
      </div>

      <nav
        className="common-sidebar__nav"
        aria-label="Restaurant navigation"
      >
        {items.map((item) => {
          const isActive =
            item.path === currentPath ||
            (item.path !== "/" &&
              currentPath.startsWith(`${item.path}/`));

          return (
            <button
              key={item.id || item.path || item.label}
              type="button"
              className={[
                "common-sidebar__item",
                isActive
                  ? "common-sidebar__item--active"
                  : "",
                item.disabled
                  ? "common-sidebar__item--disabled"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => handleNavigate(item)}
              disabled={item.disabled}
              title={collapsed ? item.label : undefined}
            >
              <span className="common-sidebar__item-icon">
                {item.icon || "•"}
              </span>

              {!collapsed && (
                <span className="common-sidebar__item-label">
                  {item.label}
                </span>
              )}

              {!collapsed && item.badge !== undefined && (
                <span className="common-sidebar__item-badge">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="common-sidebar__footer">
          <div className="common-sidebar__footer-card">
            <span className="common-sidebar__footer-icon">
              💙
            </span>
            <div>
              <strong>CraveCraft</strong>
              <span>Restaurant Partner</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;