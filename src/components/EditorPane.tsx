import { useRef } from "react";
import type { Note } from "../types";

interface EditorPaneProps {
  note: Note;
  tagDraft: string;
  onTitleChange: (title: string) => void;
  onTagDraftChange: (tags: string) => void;
  onContentChange: (content: string) => void;
}

const SNIPPET_BUTTONS: Array<{ label: string; insert: string }> = [
  { label: "H2", insert: "\n## Section Heading\n" },
  { label: "Bold", insert: "**bold text**" },
  { label: "Code", insert: "\n```ts\n// snippet\n```\n" },
  { label: "Task", insert: "\n- [ ] Task item" },
  { label: "Table", insert: "\n| Key | Value |\n| --- | --- |\n| Item | Detail |\n" },
  { label: "Quote", insert: "\n> Callout note\n" },
];

export function EditorPane({
  note,
  tagDraft,
  onTitleChange,
  onTagDraftChange,
  onContentChange,
}: EditorPaneProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onContentChange(note.content + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const updated = note.content.slice(0, start) + snippet + note.content.slice(end);
    onContentChange(updated);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <section className="pane editor-pane" aria-label="Markdown editor">
      <div className="editor-meta">
        <input
          type="text"
          className="title-input"
          aria-label="Note title"
          placeholder="Note title..."
          value={note.title}
          onChange={(e) => onTitleChange(e.target.value)}
        />
        <input
          type="text"
          className="tags-input"
          aria-label="Note tags"
          placeholder="tags (comma separated, e.g. typescript, adr)"
          value={tagDraft}
          onChange={(e) => onTagDraftChange(e.target.value)}
        />
      </div>

      <div className="format-toolbar" role="toolbar" aria-label="Markdown formatting">
        {SNIPPET_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            className="toolbar-btn"
            onClick={() => insertSnippet(btn.insert)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <textarea
        ref={textareaRef}
        className="markdown-textarea"
        aria-label="Markdown content"
        spellCheck={false}
        placeholder="Write Markdown, checklists, tables, or fenced code snippets..."
        value={note.content}
        onChange={(e) => onContentChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            insertSnippet("  ");
          }
        }}
      />
    </section>
  );
}
