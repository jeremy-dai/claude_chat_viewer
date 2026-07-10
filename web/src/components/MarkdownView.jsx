import ReactMarkdown from "react-markdown";

export default function MarkdownView({ content }) {
  if (!content) {
    return <div className="empty-state">No content</div>;
  }

  return (
    <div className="markdown">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
