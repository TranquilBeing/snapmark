import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/App";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("Snapmark React App", () => {
  it("renders starter notes and updates live preview when editing Markdown", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "Snapmark" })).toBeInTheDocument();

    const editor = screen.getByLabelText("Markdown content");
    await user.clear(editor);
    await user.type(editor, "## Live Preview Heading{enter}- [[ ] Ship release");

    const preview = screen.getByLabelText("Markdown preview");
    expect(preview).toHaveTextContent("Live Preview Heading");
    expect(preview).toHaveTextContent("0/1 tasks done");

    const checkbox = preview.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
    expect(checkbox).not.toBeNull();
    await user.click(checkbox!);
    expect(preview).toHaveTextContent("1/1 tasks done");
  });

  it("creates notes from templates, filters by search, switches view modes, and opens command palette", async () => {
    const user = userEvent.setup();
    render(<App />);

    const templateSelect = screen.getByLabelText("Create from template");
    await user.selectOptions(templateSelect, "adr");
    expect(screen.getByLabelText("Note title")).toHaveValue("Architecture Decision (ADR)");

    const search = screen.getByLabelText("Search notes");
    await user.type(search, "Utility");
    expect(screen.getByText("TypeScript Utility Snippets")).toBeInTheDocument();
    expect(screen.queryByText("Welcome to Snapmark")).not.toBeInTheDocument();

    await user.clear(search);

    await user.click(screen.getByRole("button", { name: "Preview" }));
    expect(screen.queryByLabelText("Markdown content")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Markdown preview")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Palette/i }));
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();

    const themeBtn = screen.getByLabelText("Toggle color theme");
    await user.click(themeBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
