import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import toast from "react-hot-toast";

const NewResearch = () => {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("topic");
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const { data } = await API.get("/research/all");
        setSessions(data.sessions || []);
      } catch {}
    };
    fetchSessions();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Please enter a session title");
    setLoading(true);
    try {
      const { data } = await API.post("/research/create", { title, type });
      toast.success("Session created!");
      navigate(`/session/${data.session.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create session");
    } finally {
      setLoading(false);
    }
  };

  const types = [
    { value: "topic", label: "Topic Research", desc: "Research a topic using AI" },
    { value: "pdf", label: "PDF Analysis", desc: "Upload and analyze PDF documents" },
    { value: "youtube", label: "YouTube Analysis", desc: "Analyze YouTube video transcripts" },
    { value: "mixed", label: "Mixed Research", desc: "Combine all research methods" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">New Research Session</h1>
        <p className="text-gray-400 text-sm mt-1">Create a new session to begin your research</p>
      </div>

      <form onSubmit={handleCreate} className="glass-card p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Session Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-dark"
            placeholder="e.g., Machine Learning Research"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">Research Type</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {types.map((t) => (
              <label
                key={t.value}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                  type === t.value
                    ? "border-indigo-500/50 bg-indigo-500/10 shadow-lg shadow-indigo-500/5"
                    : "border-white/10 hover:border-white/20 hover:bg-white/5"
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={t.value}
                  checked={type === t.value}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-0.5 accent-indigo-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-200">{t.label}</p>
                  <p className="text-xs text-gray-500">{t.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary py-3 text-base"
        >
          {loading ? "Creating..." : "Create Session"}
        </button>
      </form>

      {/* Existing Sessions */}
      {sessions.length > 0 && (
        <div className="glass-card">
          <div className="px-6 py-4 border-b border-white/5">
            <h2 className="font-semibold text-gray-200">Or continue with existing session</h2>
          </div>
          <div className="divide-y divide-white/5 max-h-60 overflow-y-auto">
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(`/session/${s.id}`)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-all duration-200 text-left"
              >
                <div>
                  <p className="text-sm font-medium text-gray-200">{s.title}</p>
                  <p className="text-xs text-gray-500">{s.type} • {new Date(s.created_at).toLocaleDateString()}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NewResearch;
