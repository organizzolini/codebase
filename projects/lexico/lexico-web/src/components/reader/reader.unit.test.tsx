import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Reader } from "./reader";

import type { ReaderText } from "./reader.types";
import type { ReactNode } from "react";

vi.hoisted(() => {
  vi.resetModules();
});

const readFontSize = vi.fn<() => null | string>();
const writeFontSize = vi.fn<(size: string) => void>();

vi.mock("./hooks/use-font-size/use-font-size", () => ({
  useFontSize: () => ({ readFontSize, writeFontSize }),
}));
vi.mock("./hooks/use-reader-history/use-reader-history", () => ({
  useReaderHistory: () => ({
    clear: vi.fn<() => void>(),
    entries: [],
    handleFocusEntry: vi.fn<() => void>(),
    handleLookup: vi.fn<() => void>(),
    handleOpenEntry: vi.fn<() => void>(),
  }),
}));
vi.mock("./components/reader-header/reader-header", () => ({
  ReaderHeader: (): ReactNode => <p>header</p>,
}));
vi.mock("./components/reader-hint/reader-hint", () => ({
  ReaderHint: (): ReactNode => <p>hint</p>,
}));
vi.mock("./components/reader-lines/reader-lines", () => ({
  ReaderLines: (
    properties: Readonly<{ anchor?: number; className: string }>,
  ): ReactNode => (
    <p data-testid="lines">{`${String(properties.anchor)} ${properties.className}`}</p>
  ),
}));
vi.mock("./components/reader-navigation/reader-navigation", () => ({
  ReaderNavigation: (): ReactNode => <p>navigation</p>,
}));
vi.mock("./components/font-size-control/font-size-control", () => ({
  FontSizeControl: (
    properties: Readonly<{ onChange: (size: "large") => void }>,
  ): ReactNode => (
    <button
      onClick={() => {
        properties.onChange("large");
      }}
      type="button"
    >
      font size
    </button>
  ),
}));
vi.mock("./components/reader-history/reader-history", () => ({
  ReaderHistory: (properties: Readonly<{ isOpen: boolean }>): ReactNode => (
    <p>{properties.isOpen ? "history open" : "history closed"}</p>
  ),
}));

const text = {
  lines: { edges: [] },
  slug: "vergil-aeneid",
} as unknown as ReaderText;

describe(Reader, () => {
  beforeEach(() => {
    readFontSize.mockReset();
    writeFontSize.mockReset();
  });

  it("applies its class name", () => {
    render(
      <Reader
        className="reader"
        text={text}
      />,
    );

    expect(screen.getByTestId("reader").className).toBe("reader");
  });

  it("lays out the header, hint, lines, navigation, and history", () => {
    render(
      <Reader
        line={4}
        text={text}
      />,
    );

    expect(screen.getByText("header")).toBeDefined();
    expect(screen.getByText("hint")).toBeDefined();
    expect(screen.getByText("navigation")).toBeDefined();
    expect(screen.getByText("history closed")).toBeDefined();
    expect(screen.getByTestId("lines").textContent).toMatch(/^4 font-serif/u);
  });

  it("opens and closes the history sidebar from its button", () => {
    render(
      <Reader
        line={4}
        text={text}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "History" }));

    expect(screen.getByText("history open")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "History" }));

    expect(screen.getByText("history closed")).toBeDefined();
  });

  it("remembers the font size the reader picks", () => {
    render(
      <Reader
        line={4}
        text={text}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "font size" }));

    expect(writeFontSize).toHaveBeenCalledWith("large");
  });
});
