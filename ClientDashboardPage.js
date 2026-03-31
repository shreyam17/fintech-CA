import React, { useEffect, useState } from "react";
import ExcelViewer from "../components/ExcelViewer";
import PDFPreview from "../components/PDFPreview";
import { fetchClientDashboard, getOwnExcelUrl } from "../services/clientService";

function ClientDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await fetchClientDashboard();
        setDashboard(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load dashboard");
      }
    }

    loadDashboard();
  }, []);

  return (
    <main className="dashboard-layout">
      <div className="container">
        {error && <p className="error-text">{error}</p>}

        {dashboard && (
          <>
            <div className="card">
              <h1 className="page-title">Welcome, {dashboard.user.name}</h1>
              <p className="page-subtitle">
                View your financial workbook and summary shared by your CA.
              </p>

              <div className="grid grid-3">
                <div className="kpi">
                  <h4>Assigned CA</h4>
                  <p>{dashboard.assigned_ca?.name || "Not assigned"}</p>
                </div>
                <div className="kpi">
                  <h4>Total Income</h4>
                  <p>{dashboard.excel_preview?.total_income || 0}</p>
                </div>
                <div className="kpi">
                  <h4>Net GST</h4>
                  <p>{dashboard.excel_preview?.net_gst || 0}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-2" style={{ marginTop: "20px" }}>
              <ExcelViewer fileUrl={getOwnExcelUrl()} title="My Financial Sheet" />
              <PDFPreview title="Tax Report Preview" />
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default ClientDashboardPage;
