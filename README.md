# snapmark

A fast, local-first **React 18 + TypeScript + Vite** Markdown & code snippet workbench for developers. Capture architecture notes, ADRs, runbooks, and code snippets with instant GitHub-Flavored Markdown preview, interactive checklists, tag filtering, and zero backend dependencies.

## Features

- **Live Split-Pane GFM Preview** — supports headings with live Table of Contents links, fenced code blocks, tables, blockquotes, inline formatting, and strict XSS/URL sanitization.
- **Interactive Checklists** — click any `- [ ]` / `- [x]` checkbox directly in the preview pane to toggle the underlying Markdown line.
- **Developer Templates** — one-click starters for Architecture Decision Records (ADR), Daily Dev Logs, Incident Postmortems, and Code Review Checklists.
- **Instant Organization** — search across titles, content, and `#tags`, filter by tag pills, and pin frequently referenced notes to the top.
- **Keyboard-Driven UX** — `Ctrl/Cmd+K` opens the Command Palette, `Ctrl/Cmd+E` cycles Split / Edit / Preview modes, and `Tab` inserts indentation in the editor.
- **Local-First & Portable** — persists automatically to `localStorage` with one-click copy, `.md` download, standalone styled `.html` export, and JSON workspace backup/restore.
- **Dark & Light Themes** — accessible theme toggle persisted across sessions.

## Quick Start

```bash
npm install
npm run dev
```

Open the local Vite URL printed in your terminal.

## Scripts

```bash
npm run dev        # Start local dev server with HMR
npm run typecheck  # Strict TypeScript type-checking
npm run build      # Production Vite bundle
npm test           # Run Vitest + React Testing Library suite
```

## Project Structure

```text
src/
├── App.tsx                     # Top-level workbench state, shortcuts, export/import
├── types.ts                    # Shared TypeScript interfaces
├── styles.css                  # Dark/light CSS variable theme and layout
├── lib/
│   ├── markdown.ts             # Zero-dependency GFM renderer, TOC extractor, task toggler
│   ├── storage.ts              # localStorage persistence, search/tag filters, HTML/JSON export
│   └── templates.ts            # Curated developer note templates
└── components/
    ├── Sidebar.tsx             # Search, tag filters, templates, note list
    ├── EditorPane.tsx          # Title/tag inputs, formatting toolbar, editor
    ├── PreviewPane.tsx         # Live preview, outline bar, reading/task stats
    └── CommandPalette.tsx      # Ctrl/Cmd+K quick switcher and action launcher
```

## License

MIT © [Yohan K (@TranquilBeing)](./LICENSE)
