import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Loader from "../components/Loader";
import { HiOutlinePlus, HiOutlineDocumentText, HiOutlinePlay, HiOutlineLightBulb, HiOutlineChatBubbleLeftRight, HiOutlineClipboardDocument } from "react-icons/hi2";

const Dashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await API.get("/history/all");
        setSessions(data.sessions || []);
      } catch {
        setSessions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Aggregate stats
  const totalSessions = sessions.length;
  const totalDocs = sessions.reduce((a, s) => a + (s.stats?.documents || 0), 0);
  const totalYT = sessions.reduce((a, s) => a + (s.stats?.youtubeSources || 0), 0);
  const totalTopics = sessions.reduce((a, s) => a + (s.stats?.topicResearches || 0), 0);
  const totalChats = sessions.reduce((a, s) => a + (s.stats?.chatMessages || 0), 0);
  const totalReports = sessions.reduce((a, s) => a + (s.stats?.reports || 0), 0);

  const statCards = [
    { label: "Sessions", value: totalSessions, icon: HiOutlinePlus, gradient: "from-indigo-500 to-purple-500" },
    { label: "PDFs", value: totalDocs, icon: HiOutlineDocumentText, gradient: "from-blue-500 to-cyan-500" },
    { label: "YouTube", value: totalYT, icon: HiOutlinePlay, gradient: "from-red-500 to-pink-500" },
    { label: "Topics", value: totalTopics, icon: HiOutlineLightBulb, gradient: "from-amber-500 to-orange-500" },
    { label: "Chats", value: totalChats, icon: HiOutlineChatBubbleLeftRight, gradient: "from-green-500 to-emerald-500" },
    { label: "Reports", value: totalReports, icon: HiOutlineClipboardDocument, gradient: "from-purple-500 to-pink-500" },
  ];

  if (loading) return <Loader />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Overview of your research activity</p>
        </div>
        <Link
          to="/research/new"
          className="flex items-center gap-2 btn-primary"
        >
          <HiOutlinePlus className="w-4 h-4" />
          New Research
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card-hover p-5">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-3 shadow-lg`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Sessions */}
      <div className="glass-card">
        <div className="px-6 py-4 border-b border-white/5">
          <h2 className="font-semibold text-white">Recent Sessions</h2>
        </div>
        {sessions.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No research sessions yet. Start by creating one!
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {sessions.slice(0, 5).map((session) => (
              <Link
                key={session.id}
                to={`/session/${session.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-all duration-200"
              >
                <div>
                  <p className="text-sm font-medium text-gray-200">{session.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {session.type} • {new Date(session.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-xs bg-white/5 text-gray-400 px-3 py-1.5 rounded-full border border-white/10">
                  {session.stats?.total || 0} items
                </span>
              </Link>
            ))}
          </div>
        )}
        {sessions.length > 5 && (
          <div className="px-6 py-4 border-t border-white/5">
            <Link to="/history" className="text-sm text-indigo-400 font-medium hover:text-indigo-300 transition">
              View all sessions →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
