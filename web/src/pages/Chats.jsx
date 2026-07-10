import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getConversations } from "../lib/api.js";
import { formatDate, truncate } from "../lib/format.js";

export default function Chats() {
  const [chats, setChats] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getConversations()
      .then(setChats)
      .catch((err) => setError(err.message));
  }, []);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return chats;
    return chats.filter((chat) =>
      [chat.name, chat.summary, chat.preview]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(trimmed),
    );
  }, [chats, query]);

  if (error) return <div className="error">{error}</div>;
  if (!chats.length) return <div className="loading">Loading chats…</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Chats</h1>
          <p className="page-description">{filtered.length} conversations</p>
        </div>
      </header>

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Filter by title or preview…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="list-stack">
        {filtered.map((chat) => (
          <Link key={chat.uuid} to={`/chats/${chat.uuid}`} className="list-card">
            <h3 className="list-card-title">{chat.name || "Untitled"}</h3>
            <div className="list-card-meta">
              <span>{formatDate(chat.updated_at || chat.created_at)}</span>
              <span>{chat.message_count} messages</span>
              {chat.non_empty_message_count !== chat.message_count && (
                <span className="badge">{chat.non_empty_message_count} with text</span>
              )}
            </div>
            {chat.preview ? (
              <p className="list-card-preview">{truncate(chat.preview, 220)}</p>
            ) : (
              <p className="list-card-preview">No preview available</p>
            )}
          </Link>
        ))}
      </div>
    </>
  );
}
