import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Loader from "../components/Loader";
import toast from "react-hot-toast";
import {
  HiOutlineTrash,
  HiOutlineDocumentText,
  HiOutlinePlay,
  HiOutlineLightBulb,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClipboardDocument,
} from "react-icons/hi2";
import ConfirmDialog from "../components/ConfirmDialog";

const History = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchHistory = async () => {
    try {
      const { data } = await API.get("/history/all");
      setSessions(data.sessions || []);
    } catch {
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleDelete = async (id, title) => {
    try {
      await API.delete(`/history/delete/${id}`);
      toast.success("Session deleted");
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error("Delete failed");
    } finally {
      setConfirmDelete(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Research History</h1>
        <p className="text-gray-400 text-sm mt-1">All your research sessions and activities</p>
      </div>

      {sessions.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-gray-500">No research history yet</p>
          <Link to="/research/new" className="text-indigo-400 font-medium text-sm hover:text-indigo-300 mt-2 inline-block transition">
            Start your first research →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div key={session.id} className="glass-card-hover p-5">
              <div className="flex items-start justify-between mb-3">
                <Link to={`/session/${session.id}`} className="hover:opacity-80 transition">
                  <h3 className="font-semibold text-white">{session.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {session.type} • {new Date(session.created_at).toLocaleDateString()}
                  </p>
                </Link>
                <button
                  onClick={() => setConfirmDelete({ id: session.id, title: session.title })}
                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>

              {/* Stats badges */}
              <div className="flex flex-wrap gap-2">
                {session.stats?.documents > 0 && (
                  <span className="flex items-center gap-1 text-xs bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/20">
                    <HiOutlineDocumentText className="w-3.5 h-3.5" />
                    {session.stats.documents} PDFs
                  </span>
                )}
                {session.stats?.youtubeSources > 0 && (
                  <span className="flex items-center gap-1 text-xs bg-red-500/10 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20">
                    <HiOutlinePlay className="w-3.5 h-3.5" />
                    {session.stats.youtubeSources} Videos
                  </span>
                )}
                {session.stats?.topicResearches > 0 && (
                  <span className="flex items-center gap-1 text-xs bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full border border-amber-500/20">
                    <HiOutlineLightBulb className="w-3.5 h-3.5" />
                    {session.stats.topicResearches} Topics
                  </span>
                )}
                {session.stats?.chatMessages > 0 && (
                  <span className="flex items-center gap-1 text-xs bg-green-500/10 text-green-400 px-2.5 py-1 rounded-full border border-green-500/20">
                    <HiOutlineChatBubbleLeftRight className="w-3.5 h-3.5" />
                    {session.stats.chatMessages} Chats
                  </span>
                )}
                {session.stats?.reports > 0 && (
                  <span className="flex items-center gap-1 text-xs bg-purple-500/10 text-purple-400 px-2.5 py-1 rounded-full border border-purple-500/20">
                    <HiOutlineClipboardDocument className="w-3.5 h-3.5" />
                    {session.stats.reports} Reports
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Session"
        message={confirmDelete ? `Delete "${confirmDelete.title}" and all its data? This action cannot be undone.` : ""}
        onConfirm={() => handleDelete(confirmDelete.id, confirmDelete.title)}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default History;
