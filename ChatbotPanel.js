import React, { useState } from "react";
import { askChatbot } from "../services/chatbotService";

function ChatbotPanel({ clientId }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async (event) => {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      setMessages((previous) => [...previous, { role: "user", content: query }]);
      const response = await askChatbot({ client_id: Number(clientId), query });
      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: response.answer }
      ]);
      setQuery("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to fetch chatbot response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>AI Financial Assistant</h3>
      <p className="small-text">
        Ask about GST, expenses, income, or general financial insights.
      </p>

      <div className="chatbot-messages">
        {messages.length === 0 && (
          <div className="chatbot-message">
            Example: &quot;What is the net GST for this client?&quot;
          </div>
        )}
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`chatbot-message ${message.role}`}>
            <strong>{message.role === "user" ? "You" : "Assistant"}:</strong>{" "}
            {message.content}
          </div>
        ))}
      </div>

      <form onSubmit={handleAsk}>
        <div className="form-group">
          <textarea
            className="textarea"
            rows="4"
            placeholder="Enter your financial query..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <button className="btn btn-accent" type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Ask"}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export default ChatbotPanel;
