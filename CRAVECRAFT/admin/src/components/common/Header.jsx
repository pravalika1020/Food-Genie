import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getStoredAdmin,
  logoutAdmin,
}  from "../../services/authService";

const Header = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const admin = getStoredAdmin();

  const handleLogout = () => {
    logoutAdmin();
    navigate("/login", { replace: true });
  };

  return (
    <header className="cc-header">
      <div className="cc-header-left">
        <h2>CraveCraft</h2>
        <span>Admin Panel</span>
      </div>

      <div className="cc-header-right">
        <div className="cc-admin-menu">
          <button
            type="button"
            className="cc-admin-button"
            onClick={() => setShowMenu((current) => !current)}
          >
            <span className="cc-admin-avatar">
              {(admin?.name || "A").charAt(0).toUpperCase()}
            </span>

            <span className="cc-admin-name">
              {admin?.name || "Administrator"}
            </span>
          </button>

          {showMenu && (
            <div className="cc-admin-dropdown">
              <div className="cc-admin-info">
                <strong>{admin?.name || "Administrator"}</strong>
                <span>{admin?.email || ""}</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="cc-logout-button"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;