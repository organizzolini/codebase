import { act, renderHook } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { toSearchQuery } from "../../../dictionary-page/dictionary-page.utilities";

import { useReaderHistory } from "./use-reader-history";

import type { ReaderText } from "../../reader.types";
import type { HistoryEntry } from "../use-lookup-history/use-lookup-history.types";
import type { UseReaderHistoryParameters } from "./use-reader-history.types";

vi.hoisted(() => {
  vi.resetModules();
});

const { navigate } = vi.hoisted(() => ({
  navigate: vi.fn<(options: unknown) => void>(),
}));

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));

const TEXT = {
  author: { name: "Vergil" },
  parentText: { slug: "vergil-aeneid", title: "Aeneid" },
  slug: "vergil-aeneid-1",
  title: "Book 1",
} as ReaderText;
const HERE: HistoryEntry = {
  definition: null,
  form: "",
  kind: "lookup",
  line: 4,
  recordedAt: 1,
  slug: "vergil-aeneid-1",
  token: 2,
  word: "Arma",
};

describe(useReaderHistory, () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    navigate.mockReset();
  });

  afterAll(() => {
    globalThis.localStorage.clear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useReaderHistory({
        setFocus: vi.fn<UseReaderHistoryParameters["setFocus"]>(),
        text: TEXT,
      }),
    );

    expect(result.current).toStrictEqual({
      clear: expect.any(Function) as unknown,
      entries: expect.any(Array) as unknown,
      handleFocusEntry: expect.any(Function) as unknown,
      handleLookup: expect.any(Function) as unknown,
      handleOpenEntry: expect.any(Function) as unknown,
    });
  });

  it("records the opening of the text", () => {
    const { result } = renderHook(() =>
      useReaderHistory({
        setFocus: vi.fn<UseReaderHistoryParameters["setFocus"]>(),
        text: TEXT,
      }),
    );

    expect(result.current.entries).toStrictEqual([
      expect.objectContaining({ kind: "text", slug: "vergil-aeneid-1" }),
    ]);
  });

  it("records a lookup with the text it was made in", () => {
    const { result } = renderHook(() =>
      useReaderHistory({
        setFocus: vi.fn<UseReaderHistoryParameters["setFocus"]>(),
        text: TEXT,
      }),
    );

    act(() => {
      result.current.handleLookup({
        definition: null,
        form: "",
        line: 4,
        token: 2,
        word: "Arma",
      });
    });

    expect(result.current.entries[0]).toMatchObject({
      kind: "lookup",
      slug: "vergil-aeneid-1",
      title: "Aeneid, Book 1",
      word: "Arma",
    });
  });

  it("focuses a lookup of this text and clears the focus otherwise", () => {
    const setFocus = vi.fn<(focus: unknown) => void>();
    const { result } = renderHook(() =>
      useReaderHistory({ setFocus, text: TEXT }),
    );

    result.current.handleFocusEntry(HERE);
    result.current.handleFocusEntry({ ...HERE, slug: "other" });
    result.current.handleFocusEntry(null);

    expect(setFocus.mock.calls).toStrictEqual([
      [{ line: 4, token: 2, word: "Arma" }],
      [null],
      [null],
    ]);
  });

  it("opens a search, another text, or a line of another text", () => {
    const { result } = renderHook(() =>
      useReaderHistory({
        setFocus: vi.fn<UseReaderHistoryParameters["setFocus"]>(),
        text: TEXT,
      }),
    );

    result.current.handleOpenEntry({
      kind: "search",
      query: "arma",
      recordedAt: 2,
    });
    result.current.handleOpenEntry({ ...HERE, slug: "other" });

    expect(navigate.mock.calls).toStrictEqual([
      [{ search: toSearchQuery("arma"), to: "/dictionary" }],
      [{ params: { slug: "other" }, search: { line: 4 }, to: "/texts/$slug" }],
    ]);
  });

  it("scrolls to a line of this text instead of navigating", () => {
    const line = document.createElement("div");
    line.id = "line-4";
    line.scrollIntoView = vi.fn<() => void>();
    document.body.append(line);
    const { result } = renderHook(() =>
      useReaderHistory({
        setFocus: vi.fn<UseReaderHistoryParameters["setFocus"]>(),
        text: TEXT,
      }),
    );

    result.current.handleOpenEntry(HERE);

    expect(line.scrollIntoView).toHaveBeenCalledExactlyOnceWith();
    expect(navigate).not.toHaveBeenCalled();

    line.remove();
  });
});
