import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMemory, getProjects } from "../lib/api.js";
import { formatDate, truncate } from "../lib/format.js";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [memoryMap, setMemoryMap] = useState({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getProjects(), getMemory()])
      .then(([projectList, memory]) => {
        setProjects(projectList);
        const map = {};
        for (const item of memory.project_memories || []) {
          map[item.project_uuid] = item;
        }
        setMemoryMap(map);
      })
      .catch((err) => setError(err.message));
  }, []);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return projects;
    return projects.filter((project) =>
      [project.name, project.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(trimmed),
    );
  }, [projects, query]);

  if (error) return <div className="error">{error}</div>;
  if (!projects.length) return <div className="loading">Loading projects…</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-description">{filtered.length} Claude projects</p>
        </div>
      </header>

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Filter projects…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="list-stack">
        {filtered.map((project) => {
          const memory = memoryMap[project.uuid];
          const firstSection = memory?.sections?.[0];

          return (
            <Link
              key={project.uuid}
              to={`/projects/${project.uuid}`}
              className="list-card"
            >
              <h3 className="list-card-title">{project.name}</h3>
              <div className="list-card-meta">
                <span>{formatDate(project.updated_at || project.created_at)}</span>
                <span>{project.doc_count} docs</span>
                {memory && <span className="badge badge-accent">Has memory</span>}
              </div>
              {project.description ? (
                <p className="list-card-preview">{truncate(project.description, 180)}</p>
              ) : firstSection ? (
                <p className="list-card-preview">
                  {truncate(firstSection.content, 180)}
                </p>
              ) : null}
            </Link>
          );
        })}
      </div>
    </>
  );
}
