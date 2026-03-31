import { useMemo, useRef, useState } from "react";

const OLLAMA_URL = "http://localhost:11434/api/chat";

export default function App() {
  const [model, setModel] = useState("qwen2.5:7b");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Xin chào 👋 Tôi đang chạy bằng Ollama local. Bạn hãy nhập câu hỏi ở dưới.",
    },
  ]);

  const messagesEndRef = useRef(null);

  const canSend = useMemo(() => input.trim() && !loading, [input, loading]);

  async function sendMessage(e) {
    e?.preventDefault();

    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(OLLAMA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: false,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Không gọi được Ollama");
      }

      const reply = data?.message?.content || "Không có phản hồi.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Lỗi khi gọi Ollama. Hãy kiểm tra Ollama đang chạy chưa hoặc có lỗi CORS không.\n\nChi tiết: " +
            err.message,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }

  function clearChat() {
    setMessages([
      {
        role: "assistant",
        content: "Đã xóa cuộc trò chuyện. Bạn có thể bắt đầu lại.",
      },
    ]);
  }

  return (
    <div className="app-shell">
      <div className="container py-4">
        <div className="row g-4 justify-content-center">
          <div className="col-12 col-xl-10">
            <div className="chat-card card border-0 shadow-lg overflow-hidden">
              <div className="card-header border-0 p-4 chat-header">
                <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div className="logo-badge">
                        <i className="bi bi-robot"></i>
                      </div>
                      <h2 className="m-0 fw-bold text-white">Ollama Chat UI</h2>
                    </div>
                    <p className="m-0 text-white-50">
                      Desinger : Cát Duy Thuần
                    </p>
                  </div>

                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <select
                      className="form-select model-select"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                    >
                      <option value="qwen2.5:7b">qwen2.5:7b</option>
                      <option value="llama3:latest">llama3:latest</option>
                    </select>

                    <button
                      className="btn btn-light fw-semibold"
                      onClick={clearChat}
                      type="button"
                    >
                      <i className="bi bi-trash3 me-2"></i>
                      Xóa chat
                    </button>
                  </div>
                </div>
              </div>

              <div className="card-body p-0">
                <div className="row g-0">
                  <div className="col-lg-3 sidebar-wrap">
                    <div className="sidebar p-4 h-100">
                      <div className="sidebar-box">
                        <div className="small text-uppercase text-secondary fw-bold mb-2">
                          Trạng thái
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span className="status-dot"></span>
                          <span className="fw-semibold">Đang dùng local AI</span>
                        </div>
                      </div>

                      <div className="sidebar-box">
                        <div className="small text-uppercase text-secondary fw-bold mb-2">
                          Model hiện tại
                        </div>
                        <div className="fw-bold">{model}</div>
                      </div>

                      <div className="sidebar-box">
                        <div className="small text-uppercase text-secondary fw-bold mb-2">
                          Lưu ý
                        </div>
                        <ul className="mb-0 ps-3 small text-muted">
                          <li>Ollama phải đang chạy</li>
                          <li>Test tốt nhất trên máy local</li>
                          <li>Nếu lỗi CORS thì nên thêm backend</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-9">
                    <div className="messages-wrap p-4">
                      {messages.map((msg, index) => {
                        const isUser = msg.role === "user";
                        return (
                          <div
                            key={index}
                            className={`d-flex mb-3 ${
                              isUser ? "justify-content-end" : "justify-content-start"
                            }`}
                          >
                            <div
                              className={`message-bubble ${
                                isUser ? "message-user" : "message-bot"
                              }`}
                            >
                              <div className="message-role">
                                {isUser ? (
                                  <>
                                    <i className="bi bi-person-circle me-2"></i>Bạn
                                  </>
                                ) : (
                                  <>
                                    <i className="bi bi-cpu me-2"></i>Ollama
                                  </>
                                )}
                              </div>
                              <div className="message-text">{msg.content}</div>
                            </div>
                          </div>
                        );
                      })}

                      {loading && (
                        <div className="d-flex justify-content-start mb-3">
                          <div className="message-bubble message-bot">
                            <div className="message-role">
                              <i className="bi bi-cpu me-2"></i>Ollama
                            </div>
                            <div className="message-text">
                              <span className="typing-dot"></span>
                              <span className="typing-dot"></span>
                              <span className="typing-dot"></span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef}></div>
                    </div>

                    <div className="border-top p-3 p-md-4 bg-white">
                      <form onSubmit={sendMessage}>
                        <div className="input-group input-group-lg">
                          <textarea
                            className="form-control chat-input"
                            rows="2"
                            placeholder="Nhập câu hỏi của bạn..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                          />
                          <button
                            className="btn btn-primary px-4 fw-semibold"
                            type="submit"
                            disabled={!canSend}
                          >
                            {loading ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Đang gửi
                              </>
                            ) : (
                              <>
                                <i className="bi bi-send-fill me-2"></i>
                                Gửi
                              </>
                            )}
                          </button>
                        </div>
                      </form>

                      <div className="small text-muted mt-2">
                        Mẹo: thử hỏi ngắn trước để test, ví dụ: “xin chào”, “1+1 bằng mấy”.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center text-muted small mt-3">
              Built with React + Bootstrap + Ollama local
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}