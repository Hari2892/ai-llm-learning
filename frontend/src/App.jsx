
import { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

const API_URL = import.meta.env.VITE_API_BASE_URL;

function App() {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [model, setModel] = useState("gemini-3.5-flash-lite");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setLoading(true);
    setError("");
    setResponse("");

    try {
      const result = await axios.post(`${API_URL}/api/chat`, {
        prompt,
        provider,
        model,
      });

      setResponse(result.data.response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : detail?.error ||
            detail?.message ||
            err.message ||
            "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AI LLM Assistant</h1>
        <p>Powered by OpenAI & Google Gemini</p>
      </header>

      <main className="chat-container">
        <form onSubmit={handleSubmit}>
          <div className="settings">
            <div className="form-group">
              <label>Provider</label>
              <select
                value={provider}
                onChange={(e) => {
                  const value = e.target.value;
                  setProvider(value);
                  setModel(
                    value === "gemini"
                      ? "gemini-3.5-flash-lite"
                      : "gpt-4.1-mini"
                  );
                }}
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai" disabled>OpenAI (Coming Soon)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Your Prompt</label>
            <textarea
              rows="5"
              placeholder="Ask something..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Generating..." : "Send Prompt"}
          </button>
        </form>

        {loading && (
          <div className="loading">
            Generating AI response. Please wait...
          </div>
        )}

        {error && <div className="error">{error}</div>}

        {response && (
          <section className="response-container">
            <h2>AI Response</h2>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {response}
            </ReactMarkdown>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
