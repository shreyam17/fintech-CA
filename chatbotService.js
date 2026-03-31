import api from "./api";

export async function askChatbot(payload) {
  const response = await api.post("/chatbot", payload);
  return response.data;
}
