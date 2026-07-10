import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Overview from "./pages/Overview.jsx";
import Chats from "./pages/Chats.jsx";
import ChatDetail from "./pages/ChatDetail.jsx";
import Memory from "./pages/Memory.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import DesignChatDetail from "./pages/DesignChatDetail.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="chats" element={<Chats />} />
        <Route path="chats/:uuid" element={<ChatDetail />} />
        <Route path="memory" element={<Memory />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:uuid" element={<ProjectDetail />} />
        <Route path="design-chats/:uuid" element={<DesignChatDetail />} />
      </Route>
    </Routes>
  );
}
