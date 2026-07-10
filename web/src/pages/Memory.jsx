import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MarkdownView from "../components/MarkdownView.jsx";
import { getMemory } from "../lib/api.js";

export default function Memory() {
  const [memory, setMemory] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMemory()
      .then((data) => {
        setMemory(data);
        if (data.project_memories?.length) {
          setSelectedProject(data.project_memories[0].project_uuid);
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!memory) return <div className="loading">Loading memory…</div>;

  const activeProject = memory.project_memories.find(
    (item) => item.project_uuid === selectedProject,
  );

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Memory</h1>
          <p className="page-description">
            Global Claude memory plus {memory.project_memories.length} project-specific memories
          </p>
        </div>
      </header>

      <section className="panel">
        <h2 className="panel-title">Global memory</h2>
        {memory.global_sections.map((section) => (
          <div key={section.title} className="memory-section">
            <h3 className="memory-section-title">{section.title}</h3>
            <MarkdownView content={section.content} />
          </div>
        ))}
      </section>

      <section className="panel">
        <h2 className="panel-title">Project memories</h2>
        <div className="split-grid">
          <div className="project-nav">
            {memory.project_memories.map((item) => (
              <button
                key={item.project_uuid}
                type="button"
                className={selectedProject === item.project_uuid ? "active" : ""}
                onClick={() => setSelectedProject(item.project_uuid)}
              >
                {item.project_name}
              </button>
            ))}
          </div>
          <div>
            {activeProject ? (
              <>
                <div className="list-card-meta" style={{ marginBottom: 14 }}>
                  <Link to={`/projects/${activeProject.project_uuid}`} className="badge badge-accent">
                    Open project
                  </Link>
                  <span className="badge">{activeProject.sections.length} sections</span>
                </div>
                {activeProject.sections.map((section) => (
                  <div key={section.title} className="memory-section">
                    <h3 className="memory-section-title">{section.title}</h3>
                    <MarkdownView content={section.content} />
                  </div>
                ))}
              </>
            ) : (
              <div className="empty-state">Select a project memory</div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
