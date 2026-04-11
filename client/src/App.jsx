import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NewResearch from "./pages/NewResearch";
import PdfUpload from "./pages/PdfUpload";
import YoutubeAnalysis from "./pages/YoutubeAnalysis";
import TopicResearch from "./pages/TopicResearch";
import AskAI from "./pages/AskAI";
import Report from "./pages/Report";
import History from "./pages/History";
import SessionDetails from "./pages/SessionDetails";

const App = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Protected routes with layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/research/new" element={<NewResearch />} />
        <Route path="/pdf-upload" element={<PdfUpload />} />
        <Route path="/youtube" element={<YoutubeAnalysis />} />
        <Route path="/topic-research" element={<TopicResearch />} />
        <Route path="/ask-ai" element={<AskAI />} />
        <Route path="/report" element={<Report />} />
        <Route path="/history" element={<History />} />
        <Route path="/session/:sessionId" element={<SessionDetails />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
};

export default App;
