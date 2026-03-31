import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearAuth, getStoredUser } from "../services/auth";

function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="brand">
          Fintech CA Platform
        </Link>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="small-text">
                {user.name} ({user.role})
              </span>
              <button className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" to="/login">
                Login
              </Link>
              <Link className="btn btn-primary" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
