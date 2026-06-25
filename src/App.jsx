import { useState, useRef, useEffect } from "react";
import { sendMessage } from "./lib/chat";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const assistantMsg = { role: "assistant", content: "" };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setLoading(true);

    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    try {
      await sendMessage(history, text, (chunk) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      });
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: "出错了：" + err.message,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>AI 代码解释器</h1>
        <p>粘贴任意代码，AI 逐段解释其作用</p>
      </header>

      <main className="chat-container">
        {messages.length === 0 && (
          <div className="placeholder">
            <p>粘贴一段代码开始吧，支持任意编程语言</p>
            <pre className="example">
              {`// 示例：粘贴这段代码试试\nfunction fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n-1) + fibonacci(n-2);\n}`}
            </pre>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="label">{msg.role === "user" ? "你" : "AI"}</div>
            <div className="bubble">
              {msg.content || (loading && i === messages.length - 1 ? <span className="cursor" /> : "")}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      <footer className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="粘贴代码或提问... (Enter 发送，Shift+Enter 换行)"
          disabled={loading}
          rows={4}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()}>
          {loading ? "解析中..." : "发送"}
        </button>
      </footer>
    </div>
  );
}

export default App;
