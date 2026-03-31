import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStoredUser } from "../services/auth";
import { fetchClients, getClientExcelUrl } from "../services/caService";

function CADashboardPage() {
  const user = getStoredUser();
  const [clients, setClients] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadClients() {
      try {
        const data = await fetchClients();
        setClients(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load clients");
      }
    }

    loadClients();
  }, []);

  return (
    <main className="dashboard-layout">
      <div className="container">
        <div className="card">
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Review clients, open their financial workbooks, and analyze data with AI.
          </p>
        </div>

        <div className="card" style={{ marginTop: "20px" }}>
          <div className="section-header">
            <h2>Your Clients</h2>
          </div>

          {error && <p className="error-text">{error}</p>}

          <div className="list">
            {clients.map((client) => (
              <div className="list-item" key={client.client_id}>
                <h3>{client.client_name}</h3>
                <p className="small-text">{client.client_email}</p>
                <div className="nav-actions">
                  <Link className="btn btn-primary" to={`/ca/client/${client.client_id}`}>
                    Open Details
                  </Link>
                  <a
                    className="btn btn-secondary"
                    href={getClientExcelUrl(client.client_id)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open Excel Sheet
                  </a>
                </div>
              </div>
            ))}

            {clients.length === 0 && !error && (
              <p className="small-text">No clients mapped yet.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default CADashboardPage;
