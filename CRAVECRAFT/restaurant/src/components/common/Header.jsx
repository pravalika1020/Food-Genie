import React from "react";

function Header({
  title = "Dashboard",
  subtitle = "",
  user = null,
  onMenuClick,
  onNotificationClick,
  onProfileClick,
  notificationCount = 0,
  showMenuButton = false,
}) {
  const userName =
    user?.name ||
    user?.restaurantName ||
    user?.ownerName ||
    "Restaurant";

  const userInitial = userName
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="common-header">
      <div className="common-header__left">
        {showMenuButton && (
          <button
            type="button"
            className="common-header__menu-button"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <span />
            <span />
            <span />
          </button>
        )}

        <div className="common-header__title">
          <h1>{title}</h1>

          {subtitle && (
            <p>{subtitle}</p>
          )}
        </div>
      </div>

      <div className="common-header__right">
        <button
          type="button"
          className="common-header__notification"
          onClick={onNotificationClick}
          aria-label="Notifications"
        >
          <span className="common-header__notification-icon">
            🔔
          </span>

          {notificationCount > 0 && (
            <span className="common-header__notification-badge">
              {notificationCount > 99
                ? "99+"
                : notificationCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className="common-header__profile"
          onClick={onProfileClick}
          aria-label="Open profile"
        >
          <span className="common-header__avatar">
            {userInitial}
          </span>

          <span className="common-header__user">
            <strong>{userName}</strong>
            <small>Restaurant Admin</small>
          </span>
        </button>
      </div>
    </header>
  );
}

export default Header;