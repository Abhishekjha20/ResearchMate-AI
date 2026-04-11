import { useState, useEffect, useRef } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import { HiOutlinePaperAirplane } from "react-icons/hi2";

const AskAI = () => {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const { data } = await API.get("/research/all");
        setSessions(data.sessions || []);
      } catch {} finally {
        setLoadingSessions(false);
      }
    };
    fetchSessions();
  }, []);

  useEffect(() => {
    if (sessionId) fetchHistory();
  }, [sessionId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const { data } = await API.get(`/chat/session/${sessionId}`);
      setMessages(data.chatMessages || []);
    } catch {}
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!sessionId) return toast.error("Select a session first");
    if (!question.trim()) return toast.error("Enter a question");
    setAsking(true);
    try {
      const { data } = await API.post("/chat/ask", { sessionId, question });
      setMessages((prev) => [...prev, data.chatMessage]);
      setQuestion("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to get answer");
    } finally {
      setAsking(false);
    }
  };

  if (loadingSessions) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto flex flex-col animate-fade-in" style={{ height: "calc(100vh - 7.5rem)" }}>
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-white">Ask AI</h1>
        <p className="text-gray-400 text-sm mt-1">Ask questions about your research data</p>
      </div>

      {/* Session Selector */}
      <div className="mb-4">
        <select
          value={sessionId}
          onChange={(e) => { setSessionId(e.target.value); setMessages([]); }}
          className="select-dark"
        >
          <option value="">Choose a session...</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>

      {/* Chat area */}
      <div className="flex-1 glass-card flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              {sessionId ? "Ask a question to get started" : "Select a session to begin chatting"}
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={msg.id || i} className="space-y-3">
              {/* User question */}
              <div className="flex justify-end">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-2xl rounded-br-md max-w-[80%] shadow-lg shadow-indigo-500/20">
                  <p className="text-sm">{msg.question}</p>
                </div>
              </div>
              {/* AI answer */}
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 text-gray-200 px-4 py-2.5 rounded-2xl rounded-bl-md max-w-[80%]">
                  <p className="text-sm whitespace-pre-wrap">{msg.answer}</p>
                </div>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleAsk} className="border-t border-white/10 p-3 flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={sessionId ? "Ask a question..." : "Select a session first"}
            disabled={!sessionId || asking}
            className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none text-sm disabled:opacity-50 transition-all duration-300"
          />
          <button
            type="submit"
            disabled={!sessionId || asking}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25"
          >
            <HiOutlinePaperAirplane className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AskAI;
