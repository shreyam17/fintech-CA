import React from "react";
import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <main className="hero">
      <div className="container grid grid-2">
        <section className="card">
          <h1 className="page-title">Modern accounting workflow for CAs and clients</h1>
          <p className="page-subtitle">
            Manage client relationships in MySQL, work with real Excel files, and
            use AI-assisted financial insights in one platform.
          </p>
          <div className="nav-actions">
            <Link className="btn btn-primary" to="/register">
              Get Started
            </Link>
            <Link className="btn btn-secondary" to="/login">
              Login
            </Link>
          </div>
        </section>

        <section className="grid grid-3">
          <div className="kpi">
            <h4>Role-based access</h4>
            <p>CA / Client</p>
          </div>
          <div className="kpi">
            <h4>Live Excel handling</h4>
            <p>.xlsx workflow</p>
          </div>
          <div className="kpi">
            <h4>Chat insights</h4>
            <p>GST / P&amp;L</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LandingPage;
