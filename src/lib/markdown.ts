import type { HeadingItem, NoteStats } from "../types";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "section"
  );
}

function sanitizeUrl(url: string): string | null {
  const trimmed = url.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return null;
}

function renderInline(raw: string): string {
  const codePlaceholders: string[] = [];

  // Preserve inline code spans before applying emphasis/link formatting
  let text = escapeHtml(raw).replace(/`([^`\n]+)`/g, (_m, code: string) => {
    const token = `\u0000CODE${codePlaceholders.length}\u0000`;
    codePlaceholders.push(`<code class="inline-code">${code}</code>`);
    return token;
  });

  // Links: [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
    const unescapedHref = href.replace(/&amp;/g, "&");
    const safe = sanitizeUrl(unescapedHref);
    if (!safe) return label;
    const isExternal = safe.startsWith("http://") || safe.startsWith("https://");
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${escapeHtml(safe)}"${attrs}>${label}</a>`;
  });

  // Bold, italic, strikethrough
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

  // Restore inline code
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idx: string) => {
    return codePlaceholders[Number(idx)] ?? "";
  });

  return text;
}

/**
 * Extract Markdown headings outside fenced code blocks for the Table of Contents.
 */
export function extractHeadings(markdown: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (match?.[1] && match[2]) {
      const text = match[2].trim();
      headings.push({
        level: match[1].length,
        text,
        slug: slugify(text),
      });
    }
  }
  return headings;
}

/**
 * Toggle the Nth GitHub task list item (`- [ ]` <-> `- [x]`) outside fenced code blocks.
 */
export function toggleTaskAtIndex(markdown: string, targetIndex: number): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  let taskIndex = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(\s*[-*]\s+\[)([ xX])(\]\s+.*)$/);
    if (match?.[1] && match[2] && match[3]) {
      if (taskIndex === targetIndex) {
        const nextMark = match[2].toLowerCase() === "x" ? " " : "x";
        lines[i] = `${match[1]}${nextMark}${match[3]}`;
        break;
      }
      taskIndex += 1;
    }
  }

  return lines.join("\n");
}

/**
 * Compute word count, reading time, code block count, and task progress metrics.
 */
export function computeNoteStats(markdown: string): NoteStats {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const lines = normalized === "" ? [] : normalized.split("\n");

  let inFence = false;
  let codeBlocks = 0;
  let tasksTotal = 0;
  let tasksCompleted = 0;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      if (!inFence) codeBlocks += 1;
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const taskMatch = line.match(/^\s*[-*]\s+\[([ xX])\]\s+/);
    if (taskMatch?.[1]) {
      tasksTotal += 1;
      if (taskMatch[1].toLowerCase() === "x") {
        tasksCompleted += 1;
      }
    }
  }

  const words = normalized
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`~[\]()|_]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    words,
    characters: normalized.length,
    lines: lines.length,
    codeBlocks,
    tasksTotal,
    tasksCompleted,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / 220)),
  };
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/**
 * Render GitHub-flavored Markdown into XSS-safe HTML.
 */
export function renderMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let i = 0;
  let taskIndex = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (trimmed === "") {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([A-Za-z0-9_+-]*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || "text";
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      i += 1; // skip closing fence
      html.push(
        `<div class="code-block"><div class="code-header"><span>${escapeHtml(lang)}</span></div><pre><code class="lang-${escapeHtml(lang)}">${escapeHtml(codeLines.join("\n"))}</code></pre></div>`
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      html.push("<hr />");
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch?.[1] && headingMatch[2]) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      html.push(`<h${level} id="${slugify(text)}">${renderInline(text)}</h${level}>`);
      i += 1;
      continue;
    }

    // Table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1] ?? "")
    ) {
      const headers = parseTableCells(line);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim() !== "") {
        bodyRows.push(parseTableCells(lines[i] ?? ""));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${bodyRows
        .map(
          (row) =>
            `<tr>${headers
              .map((_h, colIdx) => `<td>${renderInline(row[colIdx] ?? "")}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody>`;
      html.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote>${renderInline(quoteLines.join(" "))}</blockquote>`);
      continue;
    }

    // Unordered or task list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      let isTaskList = false;
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i] ?? "")) {
        const current = lines[i] ?? "";
        const taskMatch = current.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
        if (taskMatch?.[1] !== undefined && taskMatch[2] !== undefined) {
          isTaskList = true;
          const checked = taskMatch[1].toLowerCase() === "x";
          const currentIdx = taskIndex;
          taskIndex += 1;
          items.push(
            `<li class="task-item${checked ? " task-done" : ""}"><label><input type="checkbox" data-task-index="${currentIdx}"${checked ? " checked" : ""} /> <span>${renderInline(taskMatch[2])}</span></label></li>`
          );
        } else {
          const itemText = current.replace(/^\s*[-*]\s+/, "");
          items.push(`<li>${renderInline(itemText)}</li>`);
        }
        i += 1;
      }
      html.push(`<ul${isTaskList ? ' class="task-list"' : ""}>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? "")) {
        const itemText = (lines[i] ?? "").replace(/^\s*\d+\.\s+/, "");
        items.push(`<li>${renderInline(itemText)}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (always consume the current line to guarantee forward progress)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !/^(#{1,6}\s+\S|```|>|\s*[-*]\s+|\s*\d+\.\s+|(-{3,}|\*{3,}|_{3,})$)/.test(
        (lines[i] ?? "").trim()
      )
    ) {
      paraLines.push((lines[i] ?? "").trim());
      i += 1;
    }
    html.push(`<p>${renderInline(paraLines.join(" "))}</p>`);
  }

  return html.join("\n");
}
