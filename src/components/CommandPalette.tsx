import { useState } from "react";
import type { Note, NoteTemplate } from "../types";

interface CommandPaletteProps {
  open: boolean;
  notes: Note[];
  templates: NoteTemplate[];
  onClose: () => void;
  onSelectNote: (id: string) => void;
  onCreateFromTemplate: (template: NoteTemplate) => void;
  onToggleTheme: () => void;
  onCycleView: () => void;
}

export function CommandPalette({
  open,
  notes,
  templates,
  onClose,
  onSelectNote,
  onCreateFromTemplate,
  onToggleTheme,
  onCycleView,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedNotes = notes.filter(
    (n) => !q || n.title.toLowerCase().includes(q) || n.tags.some((t) => t.includes(q))
  );
  const matchedTemplates = templates.filter(
    (t) => !q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
  );

  const runAndClose = (fn: () => void) => {
    fn();
    setQuery("");
    onClose();
  };

  return (
    <div
      className="palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div className="palette-modal" onClick={(e) => e.stopPropagation()}>
        <input
          type="text"
          className="palette-input"
          autoFocus
          placeholder="Jump to note, insert template, or run action..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
          }}
        />

        <div className="palette-list">
          <div className="palette-group-label">Quick Actions</div>
          <button
            type="button"
            className="palette-item"
            onClick={() => runAndClose(onCycleView)}
          >
            Cycle View Mode (Split / Edit / Preview)
          </button>
          <button
            type="button"
            className="palette-item"
            onClick={() => runAndClose(onToggleTheme)}
          >
            Toggle Light / Dark Theme
          </button>

          {matchedNotes.length > 0 && (
            <>
              <div className="palette-group-label">Notes</div>
              {matchedNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  className="palette-item"
                  onClick={() => runAndClose(() => onSelectNote(note.id))}
                >
                  <span>{note.title || "Untitled Note"}</span>
                  <span className="palette-hint">{note.tags.map((t) => `#${t}`).join(" ")}</span>
                </button>
              ))}
            </>
          )}

          {matchedTemplates.length > 0 && (
            <>
              <div className="palette-group-label">New from Template</div>
              {matchedTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="palette-item"
                  onClick={() => runAndClose(() => onCreateFromTemplate(tpl))}
                >
                  <span>{tpl.name}</span>
                  <span className="palette-hint">{tpl.description}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
