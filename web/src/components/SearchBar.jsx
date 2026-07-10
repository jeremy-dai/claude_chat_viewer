import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSearchIndex } from "../lib/api.js";
import { formatDate, truncate } from "../lib/format.js";

function routeForResult(result) {
  switch (result.type) {
    case "conversation":
      return `/chats/${result.id}`;
    case "project":
      return `/projects/${result.id}`;
    case "project_memory":
      return `/projects/${result.project_uuid}?memory=1`;
    case "design_chat":
      return `/design-chats/${result.id}`;
    case "memory":
      return "/memory";
    default:
      return "/";
  }
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getSearchIndex()
      .then(setIndex)
      .catch(() => setIndex([]));
  }, []);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return index
      .filter((item) => item.haystack.includes(trimmed))
      .slice(0, 12);
  }, [index, query]);

  return (
    <div className="panel" style={{ padding: "14px 16px" }}>
      <input
        className="search-input"
        type="search"
        placeholder="Search chats, memory, and projects…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150);
        }}
      />
      {open && query.trim() && (
        <div className="list-stack" style={{ marginTop: 12 }}>
          {results.length === 0 ? (
            <div className="empty-state">No matches</div>
          ) : (
            results.map((result) => (
              <Link
                key={`${result.type}:${result.id}`}
                to={routeForResult(result)}
                className="list-card"
                onClick={() => {
                  setQuery("");
                  setOpen(false);
                }}
              >
                <h3 className="list-card-title">{result.title}</h3>
                <div className="list-card-meta">
                  <span className="badge badge-accent">{result.type}</span>
                  {result.date && <span>{formatDate(result.date)}</span>}
                </div>
                {result.subtitle && (
                  <p className="list-card-preview">{truncate(result.subtitle, 140)}</p>
                )}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
