import { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import { HiOutlineTrash, HiOutlinePlay } from "react-icons/hi2";
import ConfirmDialog from "../components/ConfirmDialog";

const YoutubeAnalysis = () => {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [videos, setVideos] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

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
    if (sessionId) fetchVideos();
  }, [sessionId]);

  const fetchVideos = async () => {
    try {
      const { data } = await API.get(`/youtube/session/${sessionId}`);
      setVideos(data.youtubeSources || []);
    } catch {}
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!sessionId) return toast.error("Select a session first");
    if (!videoUrl.trim()) return toast.error("Enter a YouTube URL");
    setAnalyzing(true);
    try {
      await API.post("/youtube/analyze", { session_id: sessionId, video_url: videoUrl });
      toast.success("Video analyzed!");
      setVideoUrl("");
      fetchVideos();
    } catch (err) {
      toast.error(err.response?.data?.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/youtube/delete/${id}`);
      toast.success("Deleted");
      fetchVideos();
    } catch {
      toast.error("Delete failed");
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleSummarize = async (id) => {
    setSummarizing(true);
    setSummary(null);
    try {
      const { data } = await API.post("/ai/summarize-youtube", { youtubeId: id });
      setSummary({ summary: data.summary, key_points: data.key_points, conclusion: data.conclusion });
      toast.success("Summary generated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Summarization failed");
    } finally {
      setSummarizing(false);
    }
  };

  if (loadingSessions) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">YouTube Analysis</h1>
        <p className="text-gray-400 text-sm mt-1">Analyze YouTube videos by extracting and processing transcripts</p>
      </div>

      {/* Analyze Form */}
      <form onSubmit={handleAnalyze} className="glass-card p-8 space-y-5">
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
          <label className="block text-sm font-medium text-gray-300 mb-2">YouTube URL</label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="input-dark"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <button
          type="submit"
          disabled={analyzing}
          className="w-full btn-primary py-3 text-base"
        >
          {analyzing ? "Analyzing..." : "Analyze Video"}
        </button>
      </form>

      {/* Video List */}
      {sessionId && (
        <div className="glass-card">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="font-semibold text-white">Analyzed Videos ({videos.length})</h2>
          </div>
          {videos.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">No videos analyzed yet</div>
          ) : (
            <div className="divide-y divide-white/5">
              {videos.map((v) => (
                <div key={v.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-white/5 transition">
                  <div className="flex items-center gap-3 min-w-0">
                    <HiOutlinePlay className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate">{v.video_title || "Untitled"}</p>
                      <p className="text-xs text-gray-500 truncate">{v.video_url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <button
                      onClick={() => handleSummarize(v.id)}
                      disabled={summarizing}
                      className="text-xs px-3 py-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition disabled:opacity-50"
                    >
                      {summarizing ? "..." : "Summarize"}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(v.id)}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Summary Result */}
      {summary && (
        <div className="glass-card p-8 space-y-4">
          <h2 className="font-semibold gradient-text text-lg">AI Summary</h2>
          <div>
            <h3 className="text-sm font-medium text-indigo-400 mb-1">Summary</h3>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{summary.summary}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-indigo-400 mb-1">Key Points</h3>
            <div className="text-sm text-gray-300 whitespace-pre-wrap">{summary.key_points}</div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-indigo-400 mb-1">Conclusion</h3>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{summary.conclusion}</p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Video"
        message="Are you sure you want to delete this YouTube source? This action cannot be undone."
        onConfirm={() => handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default YoutubeAnalysis;
