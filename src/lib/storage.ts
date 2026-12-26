import type { Note, Theme, WorkspaceBackup } from "../types";
import { escapeHtml, renderMarkdown } from "./markdown";
import { createStarterNotes } from "./templates";

const NOTES_STORAGE_KEY = "snapmark:notes:v1";
const THEME_STORAGE_KEY = "snapmark:theme:v1";

export function loadNotes(): Note[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return createStarterNotes();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createStarterNotes();
    }
    return parsed as Note[];
  } catch {
    return createStarterNotes();
  }
}

export function saveNotes(notes: Note[]): void {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function parseTagInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[,\s]+/)
        .map((t) => t.replace(/^#/, "").trim().toLowerCase())
        .filter(Boolean)
    )
  );
}

export function extractAllTags(notes: Note[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function filterNotes(notes: Note[], query: string, activeTag: string | null): Note[] {
  const q = query.trim().toLowerCase();
  const filtered = notes.filter((note) => {
    if (activeTag && !note.tags.includes(activeTag)) {
      return false;
    }
    if (!q) return true;
    return (
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q) ||
      note.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function serializeBackup(notes: Note[]): string {
  const payload: WorkspaceBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    notes,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function parseBackup(jsonText: string): Note[] {
  const parsed = JSON.parse(jsonText) as Partial<WorkspaceBackup>;
  if (parsed.version !== 1 || !Array.isArray(parsed.notes)) {
    throw new Error("Invalid Snapmark backup format (expected version 1 with notes array).");
  }

  const validNotes: Note[] = [];
  for (const item of parsed.notes) {
    if (
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      typeof item.content === "string"
    ) {
      validNotes.push({
        id: item.id,
        title: item.title,
        content: item.content,
        tags: Array.isArray(item.tags) ? item.tags.filter((t): t is string => typeof t === "string") : [],
        pinned: Boolean(item.pinned),
        createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
      });
    }
  }

  if (validNotes.length === 0) {
    throw new Error("Backup contains no valid notes.");
  }
  return validNotes;
}

export function createExportHtml(note: Note): string {
  const rendered = renderMarkdown(note.content);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(note.title || "Untitled Note")}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 780px; margin: 2.5rem auto; padding: 0 1.25rem; line-height: 1.65; color: #0f172a; }
    pre { background: #0f172a; color: #e2e8f0; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em; }
    .inline-code { background: #f1f5f9; padding: 0.15rem 0.35rem; border-radius: 4px; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
    blockquote { border-left: 4px solid #6366f1; margin: 1rem 0; padding: 0.25rem 1rem; color: #475569; }
  </style>
</head>
<body>
${rendered}
</body>
</html>
`;
}
