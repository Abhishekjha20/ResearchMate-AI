import { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import { HiOutlineSparkles } from "react-icons/hi2";
import ConfirmDialog from "../components/ConfirmDialog";

const Report = () => {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);
  const [loadingSessions, setLoadingSessions] = useState(true);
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
    if (sessionId) fetchReports();
  }, [sessionId]);

  const fetchReports = async () => {
    try {
      const { data } = await API.get(`/report/session/${sessionId}`);
      setReports(data.reports || []);
    } catch {}
  };

  const handleGenerate = async () => {
    if (!sessionId) return toast.error("Select a session first");
    setGenerating(true);
    try {
      const { data } = await API.post("/report/generate", { sessionId });
      toast.success("Report generated!");
      setActiveReport(data.report);
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "Report generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const handleView = async (id) => {
    try {
      const { data } = await API.get(`/report/${id}`);
      setActiveReport(data.report);
    } catch {
      toast.error("Failed to load report");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/report/delete/${id}`);
      toast.success("Report deleted");
      if (activeReport?.id === id) setActiveReport(null);
      fetchReports();
    } catch {
      toast.error("Delete failed");
    } finally {
      setConfirmDelete(null);
    }
  };

  if (loadingSessions) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">AI Report Generator</h1>
        <p className="text-gray-400 text-sm mt-1">Generate comprehensive research reports from your session data</p>
      </div>

      {/* Controls */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={sessionId}
            onChange={(e) => { setSessionId(e.target.value); setActiveReport(null); }}
            className="select-dark flex-1"
          >
            <option value="">Choose a session...</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            disabled={!sessionId || generating}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <HiOutlineSparkles className="w-4 h-4" />
            {generating ? "Generating..." : "Generate Report"}
          </button>
        </div>
      </div>

      {/* Previous Reports */}
      {sessionId && reports.length > 0 && (
        <div className="glass-card">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="font-semibold text-white">Previous Reports ({reports.length})</h2>
          </div>
          <div className="divide-y divide-white/5">
            {reports.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-5 py-3 hover:bg-white/5 transition">
                <button
                  onClick={() => handleView(r.id)}
                  className="text-sm font-medium text-indigo-400 hover:text-indigo-300 text-left transition"
                >
                  {r.title}
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</span>
                  <button
                    onClick={() => setConfirmDelete(r.id)}
                    className="text-xs text-red-400 hover:text-red-300 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Report */}
      {activeReport && (
        <div className="glass-card p-8 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold text-white">{activeReport.title}</h2>
            <p className="text-xs text-gray-500 mt-1">
              Generated on {new Date(activeReport.created_at).toLocaleString()}
            </p>
          </div>

          {activeReport.overview && (
            <section>
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Overview</h3>
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{activeReport.overview}</p>
            </section>
          )}

          {activeReport.summary && (
            <section>
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Summary</h3>
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{activeReport.summary}</p>
            </section>
          )}

          {activeReport.key_findings && (
            <section>
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Key Findings</h3>
              <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{activeReport.key_findings}</div>
            </section>
          )}

          {activeReport.conclusion && (
            <section>
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Conclusion</h3>
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{activeReport.conclusion}</p>
            </section>
          )}

          {activeReport.next_steps && (
            <section>
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Next Steps</h3>
              <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{activeReport.next_steps}</div>
            </section>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Report"
        message="Are you sure you want to delete this report? This action cannot be undone."
        onConfirm={() => handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default Report;
