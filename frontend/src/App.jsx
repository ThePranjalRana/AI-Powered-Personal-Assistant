import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";
import remarkGfm from "remark-gfm";

function App() {
  const [activeTab, setActiveTab] = useState("Chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(
  () => crypto.randomUUID()
);
 // Document Analysis states
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState("");
  const [documentError, setDocumentError] = useState("");

  // Research states
  const [researchTopic, setResearchTopic] = useState("");
  const [researchResult, setResearchResult] = useState("");
  const [researchSources, setResearchSources] = useState([]);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState("");

  // AI Agents states
  const [agentType, setAgentType] = useState("question");
  const [agentMessage, setAgentMessage] = useState("");
  const [agentResult, setAgentResult] = useState("");
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState("");

  const navigation = [
    { name: "Chat", icon: "💬" },
    { name: "Documents", icon: "📄" },
    { name: "Research", icon: "🔍" },
    { name: "AI Agents", icon: "🤖" },
  ];

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { text: userMessage, sender: "user" },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
        message: userMessage,
        session_id: sessionId,
      }),
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { text: data.reply, sender: "assistant" },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          text: "Unable to connect to the backend. Please check whether the server is running.",
          sender: "assistant",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };
  
    const analyzeDocument = async () => {
    if (!selectedFile || analyzing) return;

    setAnalyzing(true);
    setAnalysisResult("");
    setDocumentError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze-document",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Document analysis failed.");
      }

      setAnalysisResult(data.analysis);
    } catch (error) {
      setDocumentError(error.message || "Unable to analyze the document.");
    } finally {
      setAnalyzing(false);
    }
  };


const performResearch = async () => {
  if (!researchTopic.trim() || researchLoading) return;

  setResearchLoading(true);
  setResearchResult("");
  setResearchSources([]);
  setResearchError("");

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/research",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: researchTopic.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Research failed.");
    }

    setResearchResult(data.result);
    setResearchSources(data.sources || []);

  } catch (error) {
    setResearchError(
      error.message || "Unable to complete research."
    );
  } finally {
    setResearchLoading(false);
  }
};

const runAgent = async () => {
  if (!agentMessage.trim()) return;

  setAgentLoading(true);
  setAgentResult("");
  setAgentError("");

  try {
    const response = await fetch("http://127.0.0.1:8000/agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent: agentType,
        message: agentMessage,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Agent request failed.");
    }

    setAgentResult(data.result);
  } catch (error) {
    setAgentError(error.message);
  } finally {
    setAgentLoading(false);
  }
};

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <h2>PersonalAI</h2>
        </div>

        <button
          className="new-chat"
          onClick={() => {
          setActiveTab("Chat");
          setMessages([]);
          setSessionId(crypto.randomUUID());
        }}
        >
          + New Chat
        </button>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activeTab === item.name ? "active" : ""
              }`}
              onClick={() => setActiveTab(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">P</div>
            <div>
              <strong>My Workspace</strong>
              <small>Personal Assistant</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>{activeTab}</span>
          <div className="status">
            <span className="status-dot"></span>
            AI Assistant
          </div>
        </header>

        <section className="content">
          {activeTab === "Chat" && (
            <>
              <div className="welcome">
  <span className="welcome-icon">✦</span>

  <h1>
    Think Bigger. Discover More. Do More.
  </h1>

  <p>
    Your ideas have potential. Let AI help you turn
    questions into clarity, information into insights,
    and possibilities into meaningful progress.
  </p>

  <small>
    Your intelligent workspace starts here.
  </small>
</div>

              <div className="suggestions">
                <button
                  onClick={() =>
                    setMessage("What can you help me with?")
                  }
                >
                  <span>💡</span>
                  <strong>Ask anything</strong>
                  <small>Get answers to your questions</small>
                </button>

                <button onClick={() => setActiveTab("Documents")}>
                  <span>📄</span>
                  <strong>Analyze documents</strong>
                  <small>Understand your uploaded files</small>
                </button>

                <button onClick={() => setActiveTab("Research")}>
                  <span>🔍</span>
                  <strong>Research a topic</strong>
                  <small>Explore information and ideas</small>
                </button>

                <button onClick={() => setActiveTab("AI Agents")}>
                  <span>🤖</span>
                  <strong>Explore AI agents</strong>
                  <small>Discover intelligent capabilities</small>
                </button>
              </div>

              <div className="chat-area">
                {messages.map((msg, index) => (
                  <div
                    className={
                      msg.sender === "user"
                        ? "user-message"
                        : "assistant-message"
                    }
                    key={index}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                ))}

                {loading && (
                  <div className="assistant-message">
                    Assistant is typing...
                  </div>
                )}
              </div>

              <div className="input-area">
                <input
                  type="text"
                  placeholder="Ask your AI assistant anything..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && sendMessage()
                  }
                  disabled={loading}
                />

                <button
                  onClick={sendMessage}
                  disabled={loading || !message.trim()}
                >
                  ↑
                </button>
              </div>

              <p className="disclaimer">
                Powered by Gemini AI. Your conversations are session-based.
              </p>
            </>
          )}

          {activeTab === "Documents" && (
            <div className="section-page">
    <h1>Document Analysis</h1>
    <p>
      Upload documents to analyze and understand their content.
    </p>

    <div className="upload-box">
      <span>📂</span>
      <h3>Select Your Document</h3>
      <p>Supported formats: PDF, DOCX and TXT (Max 10 MB)</p>

      <input
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={(e) => {
          setSelectedFile(e.target.files[0] || null);
          setAnalysisResult("");
          setDocumentError("");
        }}
      />

      {selectedFile && (
        <p>Selected: {selectedFile.name}</p>
      )}

      <button
        onClick={analyzeDocument}
        disabled={!selectedFile || analyzing}
      >
        {analyzing ? "Analyzing..." : "Analyze Document"}
      </button>

      {documentError && (
        <p>{documentError}</p>
      )}

      {analysisResult && (
        <div className="analysis-result">
          <h3>Analysis Result</h3>
          <div className="markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {analysisResult}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  </div>
)}

          
{activeTab === "Research" && (
  <div className="section-page">
    <h1>Research Assistant</h1>
    <p>Explore topics and organize your research.</p>

    <div className="upload-box">
      <span>🔍</span>
      <h3>Research a Topic</h3>

      <input
        type="text"
        placeholder="Enter your research topic..."
        value={researchTopic}
        onChange={(e) => setResearchTopic(e.target.value)}
      />

      <button
        onClick={performResearch}
        disabled={!researchTopic.trim() || researchLoading}
      >
        {researchLoading ? "Researching..." : "Start Research"}
      </button>

      {researchError && <p>{researchError}</p>}

      {researchResult && (
        <div className="analysis-result">
          <h3>Research Report</h3>
          <div className="markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {researchResult}
            </ReactMarkdown>
          </div>

          <h3>Sources</h3>
          {researchSources.map((source, index) => (
            <div key={index}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.title}
              </a>
              <p>{source.snippet}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}


          
{activeTab === "AI Agents" && (
  <div className="section-page">
    <h1>Intelligent AI Agents</h1>
    <p>Choose a specialized agent to complete your task.</p>

    <div className="agent-grid">
      {[
        ["question", "Question Agent", "Answers questions"],
        ["document", "Document Agent", "Helps analyze documents"],
        ["research", "Research Agent", "Explores research topics"],
        ["automation", "Automation Agent", "Plans and organizes tasks"],
      ].map(([type, name, description]) => (
        <div
          className={`agent-card ${agentType === type ? "active" : ""}`}
          key={type}
          onClick={() => {
            setAgentType(type);
            setAgentResult("");
            setAgentError("");
          }}
        >
          <h3>{name}</h3>
          <p>{description}</p>
          <small>{agentType === type ? "Selected" : "Select Agent"}</small>
        </div>
      ))}
    </div>


<div className="agent-workspace">
  <h2>
    {agentType.charAt(0).toUpperCase() + agentType.slice(1)} Agent
  </h2>

  <textarea
    value={agentMessage}
    onChange={(e) => {
      setAgentMessage(e.target.value);
      e.target.style.height = "120px";
      e.target.style.height =
        `${Math.min(e.target.scrollHeight, 180)}px`;
    }}
    placeholder="Message your agent... What would you like it to do?"
    rows={5}
  />

  <div className="agent-composer-footer">
    <span>{agentMessage.length} characters</span>

    <button onClick={runAgent} disabled={agentLoading || !agentMessage.trim()}>
      {agentLoading ? "Processing..." : "Run Agent →"}
    </button>
  </div>

  {agentError && (
    <p className="error-message">{agentError}</p>
  )}

  {agentResult && (
    <div className="agent-result">
      <h3>Agent Response</h3>

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="table-container">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {agentResult}
      </ReactMarkdown>
    </div>
  )}
</div>
  </div>
)}
        </section>
      </main>
    </div>
  );
}

export default App;
