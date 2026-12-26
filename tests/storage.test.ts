import { describe, expect, it } from "vitest";
import {
  createExportHtml,
  extractAllTags,
  filterNotes,
  parseBackup,
  parseTagInput,
  serializeBackup,
} from "../src/lib/storage";
import type { Note } from "../src/types";

const SAMPLE_NOTES: Note[] = [
  {
    id: "n1",
    title: "API Auth ADR",
    content: "Move to short-lived JWT tokens",
    tags: ["architecture", "security"],
    pinned: false,
    createdAt: "2026-10-10T10:00:00Z",
    updatedAt: "2026-10-12T12:00:00Z",
  },
  {
    id: "n2",
    title: "Docker Snippets",
    content: "Multi-stage alpine build",
    tags: ["docker", "security"],
    pinned: true,
    createdAt: "2026-10-09T10:00:00Z",
    updatedAt: "2026-10-11T12:00:00Z",
  },
];

describe("storage and filtering helpers", () => {
  it("parses tag strings, extracts tag counts, and prioritizes pinned notes", () => {
    expect(parseTagInput("#React, TypeScript, react")).toEqual(["react", "typescript"]);
    expect(extractAllTags(SAMPLE_NOTES)).toEqual([
      { tag: "security", count: 2 },
      { tag: "architecture", count: 1 },
      { tag: "docker", count: 1 },
    ]);

    const sorted = filterNotes(SAMPLE_NOTES, "", null);
    expect(sorted[0]?.id).toBe("n2");

    const byQuery = filterNotes(SAMPLE_NOTES, "jwt", null);
    expect(byQuery).toHaveLength(1);
    expect(byQuery[0]?.id).toBe("n1");

    const byTag = filterNotes(SAMPLE_NOTES, "", "docker");
    expect(byTag).toHaveLength(1);
    expect(byTag[0]?.id).toBe("n2");
  });

  it("round-trips workspace JSON backups and rejects invalid payloads", () => {
    const json = serializeBackup(SAMPLE_NOTES);
    const restored = parseBackup(json);
    expect(restored).toHaveLength(2);
    expect(restored[0]?.title).toBe("API Auth ADR");

    expect(() => parseBackup('{"version": 99, "notes": []}')).toThrow();
  });

  it("exports a standalone HTML document", () => {
    const html = createExportHtml(SAMPLE_NOTES[0]!);
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("<title>API Auth ADR</title>");
    expect(html).toContain("Move to short-lived JWT tokens");
  });
});
