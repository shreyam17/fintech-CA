import api from "./api";

export async function fetchClientDashboard() {
  const response = await api.get("/client/dashboard");
  return response.data;
}

export function getOwnExcelUrl() {
  const baseURL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000/api";
  return `${baseURL}/client/excel`;
}
