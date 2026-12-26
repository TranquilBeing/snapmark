import { useEffect, useMemo, useRef, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { EditorPane } from "./components/EditorPane";
import { PreviewPane } from "./components/PreviewPane";
import { Sidebar } from "./components/Sidebar";
import { toggleTaskAtIndex } from "./lib/markdown";
import {
  createExportHtml,
  extractAllTags,
  filterNotes,
  loadNotes,
  loadTheme,
  parseBackup,
  parseTagInput,
  saveNotes,
  saveTheme,
  serializeBackup,
} from "./lib/storage";
import { NOTE_TEMPLATES } from "./lib/templates";
import type { Note, NoteTemplate, Theme, ViewMode } from "./types";

function makeId(): string {
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [activeNoteId, setActiveNoteId] = useState<string>(() => loadNotes()[0]?.id ?? "");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) ?? notes[0],
    [notes, activeNoteId]
  );

  const [tagDraft, setTagDraft] = useState(() => activeNote?.tags.join(", ") ?? "");

  useEffect(() => {
    setTagDraft(activeNote?.tags.join(", ") ?? "");
  }, [activeNote?.id]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveTheme(theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((current) => (current === msg ? null : current));
    }, 2500);
  };

  const allTags = useMemo(() => extractAllTags(notes), [notes]);
  const visibleNotes = useMemo(
    () => filterNotes(notes, searchQuery, activeTag),
    [notes, searchQuery, activeTag]
  );

  const createNote = (seed?: Partial<Note>) => {
    const now = new Date().toISOString();
    const note: Note = {
      id: makeId(),
      title: seed?.title ?? "Untitled Note",
      content: seed?.content ?? "# Untitled Note\n\n",
      tags: seed?.tags ?? [],
      pinned: seed?.pinned ?? false,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveNoteId(note.id);
    setActiveTag(null);
    setSearchQuery("");
  };

  const createFromTemplate = (tpl: NoteTemplate) => {
    createNote({
      title: tpl.name,
      content: tpl.content,
      tags: [...tpl.tags],
    });
    showStatus(`Created from "${tpl.name}" template`);
  };

  const updateActiveNote = (patch: Partial<Note>) => {
    if (!activeNote) return;
    const now = new Date().toISOString();
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, ...patch, updatedAt: now } : n))
    );
  };

  const togglePin = (id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const remaining = prev.filter((n) => n.id !== id);
      if (remaining.length === 0) {
        const fallback: Note = {
          id: makeId(),
          title: "Untitled Note",
          content: "# Untitled Note\n\n",
          tags: [],
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setActiveNoteId(fallback.id);
        return [fallback];
      }
      if (activeNoteId === id && remaining[0]) {
        setActiveNoteId(remaining[0].id);
      }
      return remaining;
    });
  };

  const cycleViewMode = () => {
    setViewMode((prev) => (prev === "split" ? "edit" : prev === "edit" ? "preview" : "split"));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (key === "e") {
        e.preventDefault();
        cycleViewMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleCopyMarkdown = async () => {
    if (!activeNote) return;
    try {
      await navigator.clipboard.writeText(activeNote.content);
      showStatus("Copied Markdown to clipboard");
    } catch {
      showStatus("Clipboard unavailable");
    }
  };

  const handleImportBackup = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseBackup(String(reader.result ?? ""));
        setNotes(imported);
        if (imported[0]) setActiveNoteId(imported[0].id);
        showStatus(`Imported ${imported.length} note(s)`);
      } catch (err) {
        showStatus((err as Error).message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <h1>Snapmark</h1>
          <span className="brand-sub">Developer Markdown Workbench</span>
        </div>

        <div className="topbar-controls">
          <div className="segmented" role="group" aria-label="View mode">
            {(["split", "edit", "preview"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={viewMode === mode ? "active" : ""}
                onClick={() => setViewMode(mode)}
              >
                {mode[0]?.toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>

          <button type="button" className="btn" onClick={() => setPaletteOpen(true)}>
            ⌘K Palette
          </button>

          <button type="button" className="btn" onClick={handleCopyMarkdown}>
            Copy MD
          </button>

          {activeNote && (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const slug = (activeNote.title || "note").toLowerCase().replace(/\s+/g, "-");
                  downloadFile(`${slug}.md`, activeNote.content, "text/markdown;charset=utf-8");
                }}
              >
                .md
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const slug = (activeNote.title || "note").toLowerCase().replace(/\s+/g, "-");
                  downloadFile(
                    `${slug}.html`,
                    createExportHtml(activeNote),
                    "text/html;charset=utf-8"
                  );
                }}
              >
                .html
              </button>
            </>
          )}

          <button
            type="button"
            className="btn"
            onClick={() =>
              downloadFile("snapmark-backup.json", serializeBackup(notes), "application/json")
            }
          >
            Backup
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => importInputRef.current?.click()}
          >
            Import
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              handleImportBackup(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            className="btn"
            aria-label="Toggle color theme"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="status-toast" role="status">
          {statusMessage}
        </div>
      )}

      <div className="workspace">
        <Sidebar
          notes={visibleNotes}
          activeNoteId={activeNote?.id ?? ""}
          searchQuery={searchQuery}
          activeTag={activeTag}
          allTags={allTags}
          templates={NOTE_TEMPLATES}
          onSearchChange={setSearchQuery}
          onSelectTag={setActiveTag}
          onSelectNote={setActiveNoteId}
          onCreateNote={() => createNote()}
          onCreateFromTemplate={createFromTemplate}
          onTogglePin={togglePin}
          onDeleteNote={deleteNote}
        />

        <main className={`workbench view-${viewMode}`}>
          {activeNote && (viewMode === "split" || viewMode === "edit") && (
            <EditorPane
              note={activeNote}
              tagDraft={tagDraft}
              onTitleChange={(title) => updateActiveNote({ title })}
              onTagDraftChange={(raw) => {
                setTagDraft(raw);
                updateActiveNote({ tags: parseTagInput(raw) });
              }}
              onContentChange={(content) => updateActiveNote({ content })}
            />
          )}

          {activeNote && (viewMode === "split" || viewMode === "preview") && (
            <PreviewPane
              content={activeNote.content}
              onToggleTask={(taskIndex) =>
                updateActiveNote({
                  content: toggleTaskAtIndex(activeNote.content, taskIndex),
                })
              }
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        notes={notes}
        templates={NOTE_TEMPLATES}
        onClose={() => setPaletteOpen(false)}
        onSelectNote={setActiveNoteId}
        onCreateFromTemplate={createFromTemplate}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onCycleView={cycleViewMode}
      />
    </div>
  );
}
export default App;
