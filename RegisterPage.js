import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveAuth } from "../services/auth";
import { registerUser } from "../services/authService";

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CLIENT"
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const data = await registerUser(form);
      saveAuth(data.access_token, data.user);
      navigate(data.user.role === "CA" ? "/ca/dashboard" : "/client/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <main className="auth-layout">
      <div className="container" style={{ maxWidth: "560px" }}>
        <div className="card">
          <h1 className="page-title">Register</h1>
          <p className="page-subtitle">Create an account as a Chartered Accountant or client.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input
                className="input"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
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
            <div className="form-group">
              <label htmlFor="role">Role</label>
              <select
                className="select"
                id="role"
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="CA">Chartered Accountant</option>
                <option value="CLIENT">Client</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit">
              Register
            </button>
          </form>

          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;
