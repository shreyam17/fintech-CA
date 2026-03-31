import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { getToken } from "../services/auth";

function ExcelViewer({ fileUrl, title = "Excel Viewer" }) {
  const [sheets, setSheets] = useState({});
  const [sheetNames, setSheetNames] = useState([]);
  const [activeSheet, setActiveSheet] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorkbook() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(fileUrl, {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        });

        if (!response.ok) {
          throw new Error("Unable to load Excel file");
        }

        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const parsedSheets = {};

        workbook.SheetNames.forEach((name) => {
          parsedSheets[name] = XLSX.utils.sheet_to_json(workbook.Sheets[name], {
            header: 1
          });
        });

        setSheets(parsedSheets);
        setSheetNames(workbook.SheetNames);
        setActiveSheet(workbook.SheetNames[0] || "");
      } catch (err) {
        setError(err.message || "Failed to render workbook");
      } finally {
        setLoading(false);
      }
    }

    if (fileUrl) {
      loadWorkbook();
    }
  }, [fileUrl]);

  const rows = sheets[activeSheet] || [];

  return (
    <div className="card">
      <div className="section-header">
        <div>
          <h3>{title}</h3>
          <p className="small-text">Read-only rendering of the actual .xlsx file.</p>
        </div>
      </div>

      {loading && <p>Loading workbook...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <>
          <div className="excel-sheet-nav">
            {sheetNames.map((sheetName) => (
              <button
                key={sheetName}
                className={`excel-sheet-button ${activeSheet === sheetName ? "active" : ""}`}
                onClick={() => setActiveSheet(sheetName)}
              >
                {sheetName}
              </button>
            ))}
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={`${activeSheet}-${rowIndex}`}>
                    {row.map((cell, cellIndex) => {
                      const Tag = rowIndex === 0 ? "th" : "td";
                      return <Tag key={`${rowIndex}-${cellIndex}`}>{cell}</Tag>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ExcelViewer;
