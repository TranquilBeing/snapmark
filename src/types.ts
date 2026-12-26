export type ViewMode = "split" | "edit" | "preview";
export type Theme = "dark" | "light";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  tags: string[];
  content: string;
}

export interface HeadingItem {
  level: number;
  text: string;
  slug: string;
}

export interface NoteStats {
  words: number;
  characters: number;
  lines: number;
  codeBlocks: number;
  tasksTotal: number;
  tasksCompleted: number;
  readingMinutes: number;
}

export interface WorkspaceBackup {
  version: 1;
  exportedAt: string;
  notes: Note[];
}
