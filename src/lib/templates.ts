import type { Note, NoteTemplate } from "../types";

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: "adr",
    name: "Architecture Decision (ADR)",
    description: "Record context, options considered, and consequences",
    tags: ["architecture", "adr"],
    content: `# ADR-001: Title of Decision

## Status
Proposed

## Context
Describe the technical problem, constraints, and forces influencing this decision.

## Decision
State the chosen approach clearly and concisely.

## Trade-offs

| Option | Pros | Cons |
| --- | --- | --- |
| Option A | Simple to operate | Lower throughput |
| Option B | Scales horizontally | Added complexity |

## Follow-up Tasks
- [ ] Share ADR for team review
- [ ] Update architecture diagram
- [ ] Add migration notes to README
`,
  },
  {
    id: "devlog",
    name: "Daily Dev Log",
    description: "Track focus tasks, snippets, and blockers",
    tags: ["devlog", "daily"],
    content: `# Daily Dev Log

## Focus Goals
- [ ] Ship core API validation refactor
- [ ] Review open pull requests
- [x] Fix flaky port-binding test

## Useful Snippet

\`\`\`ts
export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}
\`\`\`

## Notes & Blockers
> Keep notes short, searchable, and actionable.
`,
  },
  {
    id: "postmortem",
    name: "Incident Postmortem",
    description: "Blameless timeline, root cause, and action items",
    tags: ["incident", "ops"],
    content: `# Incident Postmortem

## Summary
- **Impact:** Elevated 5xx responses on checkout API
- **Duration:** 18 minutes
- **Severity:** SEV-2

## Timeline
1. **14:02 UTC** — Alert triggered on p99 latency spike.
2. **14:09 UTC** — Identified exhausted connection pool after deploy.
3. **14:20 UTC** — Rolled back release and verified recovery.

## Action Items
- [ ] Add connection pool saturation alert
- [ ] Enforce pool size limit via \`envguard\` schema
`,
  },
  {
    id: "review",
    name: "Code Review Checklist",
    description: "Structured review checklist for TypeScript & React PRs",
    tags: ["review", "checklist"],
    content: `# PR Review Checklist

- [ ] Edge cases and null/undefined inputs handled safely
- [ ] Types are strict without unnecessary \`any\` casts
- [ ] Tests cover both happy path and failure modes
- [ ] No hardcoded secrets or debug logs left behind
- [ ] User-facing docs updated where behavior changed
`,
  },
];

export function createStarterNotes(): Note[] {
  const now = new Date().toISOString();
  return [
    {
      id: "welcome-snapmark",
      title: "Welcome to Snapmark",
      tags: ["guide", "markdown"],
      pinned: true,
      createdAt: now,
      updatedAt: now,
      content: `# Welcome to Snapmark

**Snapmark** is a fast, local-first Markdown & code snippet workbench designed for developers.

## Highlights

- **Live Split Preview** — write Markdown on the left and inspect clean GFM output on the right.
- **Interactive Checklists** — click any checkbox directly in the preview pane to update the source Markdown.
- **Keyboard First** — press \`Ctrl/Cmd+K\` for the command palette, \`Ctrl/Cmd+N\` for a new note, or \`Ctrl/Cmd+E\` to cycle views.
- **Local-First & Portable** — stored in your browser with one-click \`.md\`, standalone \`.html\`, and JSON workspace backup export.

## Try Clicking These Tasks

- [x] Explore live split-pane rendering
- [ ] Click this checkbox in the preview pane
- [ ] Create a note from the **Templates** menu

## Example Code Snippet

\`\`\`typescript
interface Result<T> {
  ok: boolean;
  value?: T;
  error?: string;
}

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
\`\`\`

| Shortcut | Action |
| --- | --- |
| \`Ctrl/Cmd + K\` | Open Command Palette |
| \`Ctrl/Cmd + N\` | New Note |
| \`Ctrl/Cmd + E\` | Cycle Split / Edit / Preview |
`,
    },
    {
      id: "typescript-patterns",
      title: "TypeScript Utility Snippets",
      tags: ["typescript", "snippets"],
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content: `# TypeScript Utility Snippets

## Exhaustive Switch Helper

\`\`\`ts
export function assertNever(value: never): never {
  throw new Error(\`Unexpected value: \${String(value)}\`);
}
\`\`\`

## Typed Object Keys

\`\`\`ts
export function typedKeys<T extends object>(obj: T): Array<keyof T> {
  return Object.keys(obj) as Array<keyof T>;
}
\`\`\`

> Tip: Tag notes with \`typescript\`, \`ops\`, or \`adr\` to filter them instantly from the sidebar.
`,
    },
  ];
}
