import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import Loader from "../components/Loader";
import toast from "react-hot-toast";
import {
  HiOutlineDocumentText,
  HiOutlinePlay,
  HiOutlineLightBulb,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClipboardDocument,
  HiOutlineTrash,
  HiOutlineArrowLeft,
} from "react-icons/hi2";
import ConfirmDialog from "../components/ConfirmDialog";

const SessionDetails = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data } = await API.get(`/research/${sessionId}`);
        setSession(data.session);
      } catch {
        toast.error("Session not found");
        navigate("/history");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  const handleDelete = async () => {
    try {
      await API.delete(`/history/delete/${sessionId}`);
      toast.success("Session deleted");
      navigate("/history");
    } catch {
      toast.error("Delete failed");
    } finally {
      setConfirmDelete(false);
    }
  };

  if (loading) return <Loader />;
  if (!session) return null;

  const sections = [
    {
      title: "PDF Documents",
      icon: HiOutlineDocumentText,
      color: "text-blue-400",
      items: session.documents || [],
      render: (item) => (
        <div key={item.id} className="px-5 py-3 flex items-center justify-between hover:bg-white/5 transition">
          <div>
            <p className="text-sm font-medium text-gray-200">{item.file_name}</p>
            <p className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString()}</p>
          </div>
        </div>
      ),
    },
    {
      title: "YouTube Videos",
      icon: HiOutlinePlay,
      color: "text-red-400",
      items: session.youtubeSources || [],
      render: (item) => (
        <div key={item.id} className="px-5 py-3 hover:bg-white/5 transition">
          <p className="text-sm font-medium text-gray-200">{item.video_title || "Untitled"}</p>
          <a href={item.video_url} target="_blank" rel="noreferrer" className="text-xs text-indigo-400 hover:text-indigo-300 transition">
            {item.video_url}
          </a>
        </div>
      ),
    },
    {
      title: "Topic Researches",
      icon: HiOutlineLightBulb,
      color: "text-amber-400",
      items: session.topicResearches || [],
      render: (item) => (
        <div key={item.id} className="px-5 py-3 hover:bg-white/5 transition">
          <p className="text-sm font-medium text-gray-200">{item.topic}</p>
          {item.ai_summary && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.ai_summary.substring(0, 200)}</p>
          )}
        </div>
      ),
    },
    {
      title: "Chat Messages",
      icon: HiOutlineChatBubbleLeftRight,
      color: "text-green-400",
      items: session.chatMessages || [],
      render: (item) => (
        <div key={item.id} className="px-5 py-3 hover:bg-white/5 transition">
          <p className="text-sm font-medium text-gray-200">Q: {item.question}</p>
          {item.answer && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">A: {item.answer.substring(0, 200)}</p>
          )}
        </div>
      ),
    },
    {
      title: "AI Reports",
      icon: HiOutlineClipboardDocument,
      color: "text-purple-400",
      items: session.reports || [],
      render: (item) => (
        <div key={item.id} className="px-5 py-3 hover:bg-white/5 transition">
          <Link to="/report" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition">
            {item.title}
          </Link>
          <p className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString()}</p>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-300 mb-2 transition"
          >
            <HiOutlineArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-white">{session.title}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {session.type} • Created {new Date(session.created_at).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => setConfirmDelete(true)}
          className="btn-danger flex items-center gap-1.5 text-sm"
        >
          <HiOutlineTrash className="w-4 h-4" />
          Delete
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link to="/pdf-upload" className="glass-card-hover p-3 text-center">
          <HiOutlineDocumentText className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <span className="text-xs font-medium text-gray-300">Upload PDF</span>
        </Link>
        <Link to="/youtube" className="glass-card-hover p-3 text-center">
          <HiOutlinePlay className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <span className="text-xs font-medium text-gray-300">YouTube</span>
        </Link>
        <Link to="/topic-research" className="glass-card-hover p-3 text-center">
          <HiOutlineLightBulb className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <span className="text-xs font-medium text-gray-300">Topic</span>
        </Link>
        <Link to="/ask-ai" className="glass-card-hover p-3 text-center">
          <HiOutlineChatBubbleLeftRight className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <span className="text-xs font-medium text-gray-300">Ask AI</span>
        </Link>
      </div>

      {/* Data Sections */}
      {sections.map((section) => (
        <div key={section.title} className="glass-card">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
            <section.icon className={`w-5 h-5 ${section.color}`} />
            <h2 className="font-semibold text-white">
              {section.title} ({section.items.length})
            </h2>
          </div>
          {section.items.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">No {section.title.toLowerCase()} yet</div>
          ) : (
            <div className="divide-y divide-white/5">
              {section.items.map(section.render)}
            </div>
          )}
        </div>
      ))}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Session"
        message="Delete this session and all its data? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};

export default SessionDetails;
