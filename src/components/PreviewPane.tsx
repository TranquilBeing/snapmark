import { useMemo } from "react";
import { computeNoteStats, extractHeadings, renderMarkdown } from "../lib/markdown";

interface PreviewPaneProps {
  content: string;
  onToggleTask: (taskIndex: number) => void;
}

export function PreviewPane({ content, onToggleTask }: PreviewPaneProps) {
  const html = useMemo(() => renderMarkdown(content), [content]);
  const headings = useMemo(() => extractHeadings(content), [content]);
  const stats = useMemo(() => computeNoteStats(content), [content]);

  return (
    <section className="pane preview-pane" aria-label="Markdown preview">
      {headings.length > 1 && (
        <nav className="toc-bar" aria-label="Table of contents">
          <span className="toc-label">Outline:</span>
          {headings.map((h, idx) => (
            <a key={`${h.slug}-${idx}`} href={`#${h.slug}`} className="toc-chip">
              {h.text}
            </a>
          ))}
        </nav>
      )}

      <article
        className="markdown-body"
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target instanceof HTMLInputElement && target.type === "checkbox") {
            const idxAttr = target.getAttribute("data-task-index");
            if (idxAttr !== null) {
              onToggleTask(Number(idxAttr));
            }
          }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <footer className="stats-bar" aria-label="Document statistics">
        <span>{stats.words} words</span>
        <span>{stats.lines} lines</span>
        <span>{stats.codeBlocks} code block(s)</span>
        {stats.tasksTotal > 0 && (
          <span>
            {stats.tasksCompleted}/{stats.tasksTotal} tasks done
          </span>
        )}
        <span>~{stats.readingMinutes} min read</span>
      </footer>
    </section>
  );
}
