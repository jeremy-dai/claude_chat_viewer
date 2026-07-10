import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MarkdownView from "../components/MarkdownView.jsx";
import { getDesignChat } from "../lib/api.js";
import { formatDate, roleLabel } from "../lib/format.js";

export default function DesignChatDetail() {
  const { uuid } = useParams();
  const [chat, setChat] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setChat(null);
    getDesignChat(uuid)
      .then(setChat)
      .catch((err) => setError(err.message));
  }, [uuid]);

  if (error) return <div className="error">{error}</div>;
  if (!chat) return <div className="loading">Loading design chat…</div>;

  const visibleMessages = chat.messages.filter((message) => message.text);

  return (
    <>
      <header className="page-header">
        <div>
          <Link to="/" className="badge">
            ← Back to overview
          </Link>
          <h1 className="page-title">{chat.title}</h1>
          <p className="page-description">
            {chat.project?.name || "Design project"} · Updated{" "}
            {formatDate(chat.updated_at || chat.created_at)}
          </p>
        </div>
      </header>

      {visibleMessages.length === 0 ? (
        <div className="panel empty-state">
          This design chat has no readable message text in the export.
        </div>
      ) : (
        <div className="message-list">
          {visibleMessages.map((message) => (
            <article
              key={message.uuid}
              className={`message message-${message.role === "user" ? "human" : "assistant"}`}
            >
              <div className="message-header">
                <span className="message-sender">{roleLabel(message.role)}</span>
                <span className="message-time">{formatDate(message.created_at)}</span>
              </div>
              <MarkdownView content={message.text} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
