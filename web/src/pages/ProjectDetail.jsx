import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import MarkdownView from "../components/MarkdownView.jsx";
import { getMemory, getProject } from "../lib/api.js";
import { formatDate } from "../lib/format.js";

export default function ProjectDetail() {
  const { uuid } = useParams();
  const [searchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [memory, setMemory] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setProject(null);
    setSelectedDoc(null);

    Promise.all([getProject(uuid), getMemory()])
      .then(([projectData, memoryData]) => {
        setProject(projectData);
        const projectMemory = memoryData.project_memories.find(
          (item) => item.project_uuid === uuid,
        );
        setMemory(projectMemory || null);
        if (projectData.docs?.length) {
          setSelectedDoc(projectData.docs[0].uuid);
        }
      })
      .catch((err) => setError(err.message));
  }, [uuid]);

  if (error) return <div className="error">{error}</div>;
  if (!project) return <div className="loading">Loading project…</div>;

  const activeDoc = project.docs.find((doc) => doc.uuid === selectedDoc);
  const showMemory = searchParams.get("memory") === "1" || !project.docs.length;

  return (
    <>
      <header className="page-header">
        <div>
          <Link to="/projects" className="badge">
            ← Back to projects
          </Link>
          <h1 className="page-title">{project.name}</h1>
          <p className="page-description">
            Updated {formatDate(project.updated_at || project.created_at)} ·{" "}
            {project.docs.length} docs
          </p>
        </div>
      </header>

      {project.description && (
        <section className="panel">
          <h2 className="panel-title">Description</h2>
          <MarkdownView content={project.description} />
        </section>
      )}

      {project.prompt_template && (
        <section className="panel">
          <h2 className="panel-title">Prompt template</h2>
          <MarkdownView content={project.prompt_template} />
        </section>
      )}

      {memory && (
        <section className="panel" id="memory">
          <h2 className="panel-title">Project memory</h2>
          {memory.sections.map((section) => (
            <div key={section.title} className="memory-section">
              <h3 className="memory-section-title">{section.title}</h3>
              <MarkdownView content={section.content} />
            </div>
          ))}
        </section>
      )}

      {project.docs.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Project docs</h2>
          <div className="doc-list">
            {project.docs.map((doc) => (
              <button
                key={doc.uuid}
                type="button"
                className={`doc-tab ${selectedDoc === doc.uuid ? "active" : ""}`}
                onClick={() => setSelectedDoc(doc.uuid)}
              >
                {doc.filename}
              </button>
            ))}
          </div>
          {activeDoc ? (
            <>
              <div className="list-card-meta" style={{ marginBottom: 12 }}>
                <span>{formatDate(activeDoc.created_at)}</span>
              </div>
              <MarkdownView content={activeDoc.content} />
            </>
          ) : (
            <div className="empty-state">Select a document</div>
          )}
        </section>
      )}

      {!memory && !project.docs.length && !project.description && (
        <div className="panel empty-state">This project has no docs or memory in the export.</div>
      )}

      {showMemory && memory && (
        <div className="panel">
          <Link to={`/memory`} className="badge badge-accent">
            View all memory
          </Link>
        </div>
      )}
    </>
  );
}
