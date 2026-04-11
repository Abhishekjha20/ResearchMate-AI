import { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";
import Loader from "../components/Loader";

const TopicResearch = () => {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [topic, setTopic] = useState("");
  const [researching, setResearching] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingSessions, setLoadingSessions] = useState(true);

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

  const handleResearch = async (e) => {
    e.preventDefault();
    if (!sessionId) return toast.error("Select a session first");
    if (!topic.trim()) return toast.error("Enter a topic");
    setResearching(true);
    setResult(null);
    try {
      const { data } = await API.post("/ai/research-topic", { sessionId, topic });
      setResult(data.topicResearch);
      toast.success("Research completed!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Research failed");
    } finally {
      setResearching(false);
    }
  };

  if (loadingSessions) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Topic Research</h1>
        <p className="text-gray-400 text-sm mt-1">Research any topic using AI-powered analysis</p>
      </div>

      <form onSubmit={handleResearch} className="glass-card p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Select Session</label>
          <select
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className="select-dark"
          >
            <option value="">Choose a session...</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Research Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="input-dark"
            placeholder="e.g., Quantum Computing Applications"
          />
        </div>

        <button
          type="submit"
          disabled={researching}
          className="w-full btn-primary py-3 text-base"
        >
          {researching ? "Researching..." : "Research Topic"}
        </button>
      </form>

      {/* Research Result */}
      {result && (
        <div className="glass-card p-8 space-y-6">
          <h2 className="text-lg font-semibold gradient-text">Research Results</h2>
          {result.overview && (
            <div>
              <h3 className="text-sm font-semibold text-indigo-400 mb-2">Overview</h3>
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{result.overview}</p>
            </div>
          )}
          {result.key_points && (
            <div>
              <h3 className="text-sm font-semibold text-indigo-400 mb-2">Key Points</h3>
              <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{result.key_points}</div>
            </div>
          )}
          {result.important_insights && (
            <div>
              <h3 className="text-sm font-semibold text-indigo-400 mb-2">Important Insights</h3>
              <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{result.important_insights}</div>
            </div>
          )}
          {result.conclusion && (
            <div>
              <h3 className="text-sm font-semibold text-indigo-400 mb-2">Conclusion</h3>
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{result.conclusion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TopicResearch;
