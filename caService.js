import api from "./api";

export async function fetchClients() {
  const response = await api.get("/ca/clients");
  return response.data;
}

export async function fetchClientDetail(clientId) {
  const response = await api.get(`/ca/client/${clientId}`);
  return response.data;
}

export function getClientExcelUrl(clientId) {
  const baseURL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000/api";
  return `${baseURL}/ca/client/${clientId}/excel`;
}

export async function updateClientExcelRow(clientId, payload) {
  const response = await api.patch(`/ca/client/${clientId}/excel/update-row`, payload);
  return response.data;
}

export async function addClientExcelRow(clientId, payload) {
  const response = await api.post(`/ca/client/${clientId}/excel/add-row`, payload);
  return response.data;
}

export async function replaceClientExcelSheet(clientId, payload) {
  const response = await api.put(`/ca/client/${clientId}/excel/replace-sheet`, payload);
  return response.data;
}

export async function deleteClientExcelRow(clientId, sheetName, rowNumber) {
  const response = await api.delete(`/ca/client/${clientId}/excel/delete-row`, {
    params: {
      sheet_name: sheetName,
      row_number: rowNumber
    }
  });
  return response.data;
}
