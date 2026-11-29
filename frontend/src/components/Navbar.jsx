import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BrandHexIcon } from "./Icons";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <BrandHexIcon size={34} />
          <span className="brand-copy"><strong>FindIt</strong><small>K.R. Mangalam University</small></span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Home
          </NavLink>
          <a href="/#browse" className="nav-link">Browse items</a>

          {isAuthenticated && (
            <>
              <NavLink
                to="/post"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                + Post Item
              </NavLink>
              <NavLink
                to="/my-activity"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                My Claims &amp; Posts
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `nav-link admin-link ${isActive ? "active" : ""}`
              }
            >
              Security Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-user">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {user.name}
              </span>
              <span
                className={`badge ${
                  isAdmin ? "badge-admin" : "badge-neutral"
                }`}
              >
                {isAdmin ? "Security Staff" : "Student"}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
