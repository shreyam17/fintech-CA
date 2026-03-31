import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ChatbotPanel from "../components/ChatbotPanel";
import ExcelEditor from "../components/ExcelEditor";
import ExcelViewer from "../components/ExcelViewer";
import { fetchClientDetail, getClientExcelUrl } from "../services/caService";

function ClientDetailPage() {
  const { clientId } = useParams();
  const [detail, setDetail] = useState(null);
  const [viewerKey, setViewerKey] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDetail() {
      try {
        setError("");
        const response = await fetchClientDetail(clientId);
        setDetail(response);
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load client details");
      }
    }

    loadDetail();
  }, [clientId]);

  const handleUpdated = (response) => {
    setDetail((previous) => ({
      ...previous,
      excel_preview: response.excel_preview,
      workbook_data: response.workbook_data
    }));
    setViewerKey((previous) => previous + 1);
  };

  if (error) {
    return (
      <main className="dashboard-layout">
        <div className="container">
          <p className="error-text">{error}</p>
        </div>
      </main>
    );
  }

  if (!detail) {
    return (
      <main className="dashboard-layout">
        <div className="container">
          <p>Loading client details...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-layout">
      <div className="container">
        <div className="grid grid-2">
          <div className="grid">
            <div className="card">
              <h1 className="page-title">{detail.client.name}</h1>
              <p className="page-subtitle">{detail.client.email}</p>

              <div className="grid grid-3">
                <div className="kpi">
                  <h4>Total Income</h4>
                  <p>{detail.excel_preview.total_income}</p>
                </div>
                <div className="kpi">
                  <h4>Total Expenses</h4>
                  <p>{detail.excel_preview.total_expenses}</p>
                </div>
                <div className="kpi">
                  <h4>Net GST</h4>
                  <p>{detail.excel_preview.net_gst}</p>
                </div>
              </div>
            </div>

            <ExcelViewer
              key={viewerKey}
              fileUrl={getClientExcelUrl(clientId)}
              title={`${detail.client.name} Workbook`}
            />

            <ExcelEditor
              clientId={clientId}
              workbookData={detail.workbook_data}
              onUpdated={handleUpdated}
            />
          </div>

          <ChatbotPanel clientId={clientId} />
        </div>
      </div>
    </main>
  );
}

export default ClientDetailPage;
