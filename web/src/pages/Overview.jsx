import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getConversations,
  getDesignChats,
  getMeta,
  getProjects,
} from "../lib/api.js";
import { formatDate, truncate } from "../lib/format.js";

export default function Overview() {
  const [meta, setMeta] = useState(null);
  const [recentChats, setRecentChats] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [designChats, setDesignChats] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getMeta(), getConversations(), getProjects(), getDesignChats()])
      .then(([metaData, chats, projects, designs]) => {
        setMeta(metaData);
        setRecentChats(chats.slice(0, 6));
        setRecentProjects(projects.slice(0, 6));
        setDesignChats(designs);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!meta) return <div className="loading">Loading overview…</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-description">
            Explore your Claude export locally — chats, memory, and projects in one place.
          </p>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Conversations</div>
          <div className="stat-value">{meta.conversation_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Messages</div>
          <div className="stat-value">{meta.message_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Projects</div>
          <div className="stat-value">{meta.project_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Project memories</div>
          <div className="stat-value">{meta.project_memory_count}</div>
        </div>
      </div>

      <section className="panel">
        <h2 className="panel-title">Recent chats</h2>
        <div className="list-stack">
          {recentChats.map((chat) => (
            <Link key={chat.uuid} to={`/chats/${chat.uuid}`} className="list-card">
              <h3 className="list-card-title">{chat.name}</h3>
              <div className="list-card-meta">
                <span>{formatDate(chat.updated_at || chat.created_at)}</span>
                <span>{chat.message_count} messages</span>
              </div>
              {chat.preview && (
                <p className="list-card-preview">{truncate(chat.preview, 160)}</p>
              )}
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Projects</h2>
        <div className="list-stack">
          {recentProjects.map((project) => (
            <Link
              key={project.uuid}
              to={`/projects/${project.uuid}`}
              className="list-card"
            >
              <h3 className="list-card-title">{project.name}</h3>
              <div className="list-card-meta">
                <span>{formatDate(project.updated_at || project.created_at)}</span>
                <span>{project.doc_count} docs</span>
              </div>
              {project.description && (
                <p className="list-card-preview">{truncate(project.description, 160)}</p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {designChats.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Design chats</h2>
          <div className="list-stack">
            {designChats.map((chat) => (
              <Link
                key={chat.uuid}
                to={`/design-chats/${chat.uuid}`}
                className="list-card"
              >
                <h3 className="list-card-title">{chat.title}</h3>
                <div className="list-card-meta">
                  <span>{chat.project?.name || "Design project"}</span>
                  <span>{chat.message_count} messages</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
