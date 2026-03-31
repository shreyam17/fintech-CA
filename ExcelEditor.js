import React, { useEffect, useState } from "react";
import {
  addClientExcelRow,
  deleteClientExcelRow,
  replaceClientExcelSheet,
  updateClientExcelRow
} from "../services/caService";

const SHEET_COLUMNS = {
  Expenses: ["Category", "Amount"],
  Income: ["Source", "Amount"],
  GST: ["Input Tax", "Output Tax", "Net GST"]
};

function emptyStateForSheet(sheetName) {
  return SHEET_COLUMNS[sheetName].reduce((accumulator, column) => {
    accumulator[column] = "";
    return accumulator;
  }, {});
}

function ExcelEditor({ clientId, workbookData, onUpdated }) {
  const [sheetName, setSheetName] = useState("Expenses");
  const [editRowNumber, setEditRowNumber] = useState(2);
  const [editValues, setEditValues] = useState(emptyStateForSheet("Expenses"));
  const [newValues, setNewValues] = useState(emptyStateForSheet("Expenses"));
  const [deleteRowNumber, setDeleteRowNumber] = useState(2);
  const [bulkRows, setBulkRows] = useState("[]");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rows = workbookData?.[sheetName] || [];
  const columns = SHEET_COLUMNS[sheetName];

  useEffect(() => {
    setEditValues(emptyStateForSheet(sheetName));
    setNewValues(emptyStateForSheet(sheetName));
    setEditRowNumber(2);
    setDeleteRowNumber(2);
    setBulkRows(JSON.stringify(rows, null, 2));
  }, [sheetName, workbookData, rows]);

  const normalizeValues = (values) => {
    const normalized = {};
    Object.entries(values).forEach(([key, value]) => {
      if (value === "") {
        normalized[key] = null;
        return;
      }
      const numeric = Number(value);
      normalized[key] = Number.isNaN(numeric) ? value : numeric;
    });
    return normalized;
  };

  const clearStatus = () => {
    setMessage("");
    setError("");
  };

  const handleFieldChange = (setter, key, value) => {
    setter((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const submitUpdateRow = async (event) => {
    event.preventDefault();
    clearStatus();
    setLoading(true);
    try {
      const response = await updateClientExcelRow(clientId, {
        sheet_name: sheetName,
        row_number: Number(editRowNumber),
        values: normalizeValues(editValues)
      });
      setMessage(response.message);
      onUpdated(response);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to update row");
    } finally {
      setLoading(false);
    }
  };

  const submitAddRow = async (event) => {
    event.preventDefault();
    clearStatus();
    setLoading(true);
    try {
      const response = await addClientExcelRow(clientId, {
        sheet_name: sheetName,
        values: normalizeValues(newValues)
      });
      setMessage(response.message);
      onUpdated(response);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to add row");
    } finally {
      setLoading(false);
    }
  };

  const submitDeleteRow = async (event) => {
    event.preventDefault();
    clearStatus();
    setLoading(true);
    try {
      const response = await deleteClientExcelRow(clientId, sheetName, Number(deleteRowNumber));
      setMessage(response.message);
      onUpdated(response);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete row");
    } finally {
      setLoading(false);
    }
  };

  const submitReplaceSheet = async (event) => {
    event.preventDefault();
    clearStatus();
    setLoading(true);
    try {
      const parsedRows = JSON.parse(bulkRows);
      const response = await replaceClientExcelSheet(clientId, {
        sheet_name: sheetName,
        rows: parsedRows.map((row) => ({ values: row }))
      });
      setMessage(response.message);
      onUpdated(response);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to replace sheet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Python Excel Editor</h3>
      <p className="small-text">
        These actions update the actual `.xlsx` file through FastAPI and openpyxl.
      </p>

      <div className="form-group">
        <label htmlFor="sheetName">Sheet</label>
        <select
          id="sheetName"
          className="select"
          value={sheetName}
          onChange={(event) => setSheetName(event.target.value)}
        >
          {Object.keys(SHEET_COLUMNS).map((sheet) => (
            <option key={sheet} value={sheet}>
              {sheet}
            </option>
          ))}
        </select>
      </div>

      <div style={{ overflowX: "auto", marginBottom: "20px" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Excel Row</th>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1}>No data found</td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={`${sheetName}-${index}`}>
                  <td>{index + 2}</td>
                  {columns.map((column) => (
                    <td key={column}>{row[column] ?? ""}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <form onSubmit={submitUpdateRow}>
        <h4>Update Existing Row</h4>
        <div className="form-group">
          <label htmlFor="editRowNumber">Row Number</label>
          <input
            id="editRowNumber"
            className="input"
            type="number"
            min="2"
            value={editRowNumber}
            onChange={(event) => setEditRowNumber(event.target.value)}
          />
        </div>
        {columns.map((column) => (
          <div className="form-group" key={`edit-${column}`}>
            <label htmlFor={`edit-${column}`}>{column}</label>
            <input
              id={`edit-${column}`}
              className="input"
              value={editValues[column] ?? ""}
              onChange={(event) => handleFieldChange(setEditValues, column, event.target.value)}
            />
          </div>
        ))}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          Update Row
        </button>
      </form>

      <form onSubmit={submitAddRow} style={{ marginTop: "24px" }}>
        <h4>Add New Row</h4>
        {columns.map((column) => (
          <div className="form-group" key={`new-${column}`}>
            <label htmlFor={`new-${column}`}>{column}</label>
            <input
              id={`new-${column}`}
              className="input"
              value={newValues[column] ?? ""}
              onChange={(event) => handleFieldChange(setNewValues, column, event.target.value)}
            />
          </div>
        ))}
        <button className="btn btn-accent" type="submit" disabled={loading}>
          Add Row
        </button>
      </form>

      <form onSubmit={submitDeleteRow} style={{ marginTop: "24px" }}>
        <h4>Delete Row</h4>
        <div className="form-group">
          <label htmlFor="deleteRowNumber">Row Number</label>
          <input
            id="deleteRowNumber"
            className="input"
            type="number"
            min="2"
            value={deleteRowNumber}
            onChange={(event) => setDeleteRowNumber(event.target.value)}
          />
        </div>
        <button className="btn btn-danger" type="submit" disabled={loading}>
          Delete Row
        </button>
      </form>

      <form onSubmit={submitReplaceSheet} style={{ marginTop: "24px" }}>
        <h4>Replace Entire Sheet</h4>
        <div className="form-group">
          <label htmlFor="bulkRows">Rows JSON</label>
          <textarea
            id="bulkRows"
            className="textarea"
            rows="10"
            value={bulkRows}
            onChange={(event) => setBulkRows(event.target.value)}
          />
        </div>
        <button className="btn btn-secondary" type="submit" disabled={loading}>
          Replace Sheet
        </button>
      </form>

      {message && <p className="success-text">{message}</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export default ExcelEditor;
