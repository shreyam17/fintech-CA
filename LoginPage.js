import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveAuth } from "../services/auth";
import { loginUser } from "../services/authService";

function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const data = await loginUser(form);
      saveAuth(data.access_token, data.user);
      navigate(data.user.role === "CA" ? "/ca/dashboard" : "/client/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <main className="auth-layout">
      <div className="container" style={{ maxWidth: "520px" }}>
        <div className="card">
          <h1 className="page-title">Login</h1>
          <p className="page-subtitle">Access your CA or client workspace.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                className="input"
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                className="input"
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit">
              Login
            </button>
          </form>

          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    </main>
  );
}

export default LoginPage;
