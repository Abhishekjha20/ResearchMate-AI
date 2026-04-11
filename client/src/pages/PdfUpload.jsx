import { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import { HiOutlineCloudArrowUp, HiOutlineTrash, HiOutlineDocumentText } from "react-icons/hi2";
import ConfirmDialog from "../components/ConfirmDialog";

const PdfUpload = () => {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [pdfs, setPdfs] = useState([]);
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
    if (sessionId) fetchPdfs();
  }, [sessionId]);

  const fetchPdfs = async () => {
    try {
      const { data } = await API.get(`/pdf/session/${sessionId}`);
      setPdfs(data.documents || []);
    } catch {}
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!sessionId) return toast.error("Select a session first");
    if (!file) return toast.error("Select a PDF file");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("pdf", file);
      formData.append("session_id", sessionId);
      await API.post("/pdf/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("PDF uploaded and processed!");
      setFile(null);
      fetchPdfs();
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/pdf/delete/${id}`);
      toast.success("PDF deleted");
      fetchPdfs();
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
      const { data } = await API.post("/ai/summarize-pdf", { documentId: id });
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
        <h1 className="text-3xl font-bold text-white">PDF Upload & Analysis</h1>
        <p className="text-gray-400 text-sm mt-1">Upload PDF documents to extract and analyze content</p>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="glass-card p-8 space-y-5">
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
          <label className="block text-sm font-medium text-gray-300 mb-2">PDF File</label>
          <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-indigo-500/50 transition-all duration-300 bg-white/5">
            <HiOutlineCloudArrowUp className="w-8 h-8 text-gray-500 mx-auto mb-2" />
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
              className="text-sm text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-500/30"
            />
            {file && <p className="text-sm text-gray-300 mt-2">{file.name}</p>}
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full btn-primary py-3 text-base"
        >
          {uploading ? "Uploading & Processing..." : "Upload PDF"}
        </button>
      </form>

      {/* PDF List */}
      {sessionId && (
        <div className="glass-card">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="font-semibold text-white">Uploaded PDFs ({pdfs.length})</h2>
          </div>
          {pdfs.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">No PDFs uploaded yet</div>
          ) : (
            <div className="divide-y divide-white/5">
              {pdfs.map((pdf) => (
                <div key={pdf.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-white/5 transition">
                  <div className="flex items-center gap-3">
                    <HiOutlineDocumentText className="w-5 h-5 text-red-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-200">{pdf.file_name}</p>
                      <p className="text-xs text-gray-500">{new Date(pdf.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSummarize(pdf.id)}
                      disabled={summarizing}
                      className="text-xs px-3 py-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition disabled:opacity-50"
                    >
                      {summarizing ? "..." : "Summarize"}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(pdf.id)}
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
        title="Delete PDF"
        message="Are you sure you want to delete this PDF? This action cannot be undone."
        onConfirm={() => handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default PdfUpload;
