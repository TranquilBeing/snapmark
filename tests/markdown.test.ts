import { describe, expect, it } from "vitest";
import {
  computeNoteStats,
  extractHeadings,
  renderMarkdown,
  toggleTaskAtIndex,
} from "../src/lib/markdown";

describe("markdown engine", () => {
  it("renders headings, tables, code fences, tasks, and inline formatting", () => {
    const md = [
      "# Release Notes",
      "",
      "Supports **bold**, *italic*, ~~strike~~, `inline()`, and [docs](https://example.com).",
      "",
      "- [x] Build parser",
      "- [ ] Add export",
      "",
      "| Col A | Col B |",
      "| --- | --- |",
      "| 1 | 2 |",
      "",
      "```ts",
      "const x = 1 < 2;",
      "```",
    ].join("\n");

    const html = renderMarkdown(md);
    expect(html).toContain('<h1 id="release-notes">Release Notes</h1>');
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<del>strike</del>");
    expect(html).toContain('<code class="inline-code">inline()</code>');
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('data-task-index="0" checked');
    expect(html).toContain('data-task-index="1"');
    expect(html).toContain("<table><thead><tr><th>Col A</th><th>Col B</th></tr></thead>");
    expect(html).toContain("const x = 1 &lt; 2;");
  });

  it("escapes raw HTML tags and blocks unsafe javascript: links", () => {
    const hostile = '<script>alert("xss")</script> [click](javascript:alert(1))';
    const html = renderMarkdown(hostile);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("javascript:");
  });

  it("extracts outline headings while ignoring fenced code blocks", () => {
    const md = [
      "# Top Title",
      "```md",
      "# Not A Real Heading",
      "```",
      "## Architecture",
    ].join("\n");

    expect(extractHeadings(md)).toEqual([
      { level: 1, text: "Top Title", slug: "top-title" },
      { level: 2, text: "Architecture", slug: "architecture" },
    ]);
  });

  it("toggles checkboxes by index and computes document statistics", () => {
    const md = "# Tasks\n- [ ] First\n- [x] Second\n```ts\nconst a = 1;\n```\n";
    const toggled = toggleTaskAtIndex(md, 0);
    expect(toggled).toContain("- [x] First");
    expect(toggled).toContain("- [x] Second");

    const stats = computeNoteStats(toggled);
    expect(stats.tasksTotal).toBe(2);
    expect(stats.tasksCompleted).toBe(2);
    expect(stats.codeBlocks).toBe(1);
    expect(stats.words).toBeGreaterThan(0);
  });

  it("handles partial/incomplete markdown prefixes cleanly during live typing", () => {
    const partials = ["# ", "## ", "###   ", "- ", "* ", "1. ", ">", "> ", "```", "| a |"];
    for (const input of partials) {
      expect(() => renderMarkdown(input)).not.toThrow();
    }
  });
});
