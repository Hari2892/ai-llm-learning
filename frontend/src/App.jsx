
import { useState } from "react";
import { generateResponse } from "./services/api";
import { Send, Bot, Sparkles, Loader2 } from "lucide-react";
import "./App.css";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const providerModels = {
    gemini: [
        {
            label: "Gemini 3.5 Flash Lite",
            value: "gemini-3.5-flash-lite",
        },
    ],
    openai: [
        {
            label: "GPT-4.1 Mini",
            value: "gpt-4.1-mini",
        },
    ],
};

function App() {
    const [provider, setProvider] = useState("gemini");
    const [model, setModel] = useState("gemini-3.5-flash-lite");
    const [prompt, setPrompt] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleProviderChange = (value) => {
        setProvider(value);
        setModel(providerModels[value][0].value);
        setResponse("");
        setError("");
    };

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
            const result = await generateResponse({
                prompt,
                provider,
                model,
            });

            if (result.success) {
                setResponse(result.response);
            } else {
                setError("Unable to generate a response.");
            }
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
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
                <div className="brand">
                    <div className="brand-icon">
                        <Bot size={25} />
                    </div>

                    <div>
                        <h1>AI LLM Assistant</h1>
                        <p>Your personal AI workspace</p>
                    </div>
                </div>

                <div className="status">
                    <span className="status-dot"></span>
                    Ready to assist
                </div>
            </header>

            <main className="main-content">

                <section className="welcome-section">
                    <div className="welcome-icon">
                        <Sparkles size={28} />
                    </div>

                    <h2>What can I help you with?</h2>

                    <p>
                        Select your preferred AI provider,
                        enter a prompt and get an intelligent response.
                    </p>
                </section>

                <section className="chat-card">

                    <form onSubmit={handleSubmit}>

                        <div className="form-row">

                            <div className="form-group">
                                <label htmlFor="provider">
                                    LLM Provider
                                </label>

                                <select
                                    id="provider"
                                    value={provider}
                                    onChange={(e) =>
                                        handleProviderChange(e.target.value)
                                    }
                                >
                                    <option value="gemini">Google Gemini</option>
                                    <option value="openai" disabled>
                                        OpenAI (Coming Soon)
                                    </option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="model">
                                    Model
                                </label>

                                <select
                                    id="model"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                >
                                    {providerModels[provider].map((item) => (
                                        <option
                                            key={item.value}
                                            value={item.value}
                                        >
                                            {item.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        <div className="form-group prompt-group">
                            <label htmlFor="prompt">
                                Your Prompt
                            </label>

                            <textarea
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Ask me anything... e.g. Explain Python decorators with examples."
                                rows={5}
                                disabled={loading}
                            />
                        </div>

                        <div className="submit-row">
                            <span className="helper-text">
                                Powered by {provider === "gemini"
                                    ? "Google Gemini"
                                    : "OpenAI"}
                            </span>

                            <button
                                type="submit"
                                disabled={loading || !prompt.trim()}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="spin" size={18} />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Send size={17} />
                                        Generate Response
                                    </>
                                )}
                            </button>
                        </div>

                    </form>

                </section>

                {error && (
                    <div className="error-box">
                        <strong>Error:</strong> {error}
                    </div>
                )}

                {(response || loading) && (
                    <section className="response-card">

                        <div className="response-header">
                            <div className="response-title">
                                <Bot size={21} />
                                <h3>AI Response</h3>
                            </div>

                            <span className="provider-badge">
                                {provider.toUpperCase()}
                            </span>
                        </div>

                        {loading ? (
                            <div className="loading-message">
                                <Loader2 className="spin" size={22} />
                                Generating your response...
                            </div>
                        ) : (
                            <div className="response-content">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {response}
                              </ReactMarkdown>
                          </div>
                        )}

                    </section>
                )}

            </main>

            <footer className="app-footer">
                AI LLM Assistant · Built with React & FastAPI
            </footer>

        </div>
    );
}

export default App;
