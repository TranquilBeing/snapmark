import type { Note, NoteTemplate } from "../types";

interface SidebarProps {
  notes: Note[];
  activeNoteId: string;
  searchQuery: string;
  activeTag: string | null;
  allTags: Array<{ tag: string; count: number }>;
  templates: NoteTemplate[];
  onSearchChange: (q: string) => void;
  onSelectTag: (tag: string | null) => void;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onCreateFromTemplate: (template: NoteTemplate) => void;
  onTogglePin: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

function getExcerpt(content: string): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#>*`[\]()_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.slice(0, 72) || "Empty note";
}

export function Sidebar({
  notes,
  activeNoteId,
  searchQuery,
  activeTag,
  allTags,
  templates,
  onSearchChange,
  onSelectTag,
  onSelectNote,
  onCreateNote,
  onCreateFromTemplate,
  onTogglePin,
  onDeleteNote,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Notes sidebar">
      <div className="sidebar-actions">
        <button type="button" className="btn btn-primary" onClick={onCreateNote}>
          + New Note
        </button>
        <select
          aria-label="Create from template"
          className="template-select"
          value=""
          onChange={(e) => {
            const tpl = templates.find((t) => t.id === e.target.value);
            if (tpl) onCreateFromTemplate(tpl);
          }}
        >
          <option value="" disabled>
            Templates...
          </option>
          {templates.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>
      </div>

      <div className="search-box">
        <input
          type="search"
          aria-label="Search notes"
          placeholder="Search notes or #tags..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {allTags.length > 0 && (
        <div className="tag-bar" role="group" aria-label="Filter by tag">
          <button
            type="button"
            className={`tag-pill${activeTag === null ? " active" : ""}`}
            onClick={() => onSelectTag(null)}
          >
            all
          </button>
          {allTags.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              className={`tag-pill${activeTag === tag ? " active" : ""}`}
              onClick={() => onSelectTag(activeTag === tag ? null : tag)}
            >
              #{tag} <span>{count}</span>
            </button>
          ))}
        </div>
      )}

      <ul className="note-list" aria-label="Note list">
        {notes.length === 0 ? (
          <li className="empty-state">No notes match your filter.</li>
        ) : (
          notes.map((note) => {
            const isActive = note.id === activeNoteId;
            return (
              <li
                key={note.id}
                className={`note-card${isActive ? " active" : ""}`}
              >
                <button
                  type="button"
                  className="note-card-main"
                  onClick={() => onSelectNote(note.id)}
                >
                  <div className="note-card-title">
                    {note.pinned && (
                      <span className="pin-badge" title="Pinned">
                        PIN
                      </span>
                    )}
                    <span>{note.title || "Untitled Note"}</span>
                  </div>
                  <p className="note-card-excerpt">{getExcerpt(note.content)}</p>
                  {note.tags.length > 0 && (
                    <div className="note-card-tags">
                      {note.tags.map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  )}
                </button>
                <div className="note-card-controls">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
                    title={note.pinned ? "Unpin note" : "Pin note"}
                    onClick={() => onTogglePin(note.id)}
                  >
                    {note.pinned ? "★" : "☆"}
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Delete ${note.title}`}
                    title="Delete note"
                    onClick={() => onDeleteNote(note.id)}
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </aside>
  );
}
