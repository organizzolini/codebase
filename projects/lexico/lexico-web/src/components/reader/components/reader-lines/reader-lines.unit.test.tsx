import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { mockPartially } from "@codebase/testing";

import { useMergedLines } from "../../hooks/use-merged-lines/use-merged-lines";
import { getText } from "../../reader.utilities";

import { ReaderLines } from "./reader-lines";

import type { LineConnection } from "../../reader.types";

const { mergeLines } = renderHook(() => useMergedLines()).result.current;

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock("../../reader.utilities", async (importOriginal) =>
  mockPartially(await importOriginal(), {
    getText: vi.fn<() => Promise<null>>(),
  }),
);

/** A page holding one line with no tokens. */
function page(id: string, hasNextPage: boolean): LineConnection {
  return {
    edges: [{ node: { id, index: 0, label: id, tokens: { edges: [] } } }],
    pageInfo: { endCursor: id, hasNextPage },
  };
}

describe(ReaderLines, () => {
  it("applies its class name", () => {
    render(
      <ReaderLines
        className="reader-lines"
        initial={page("a", false)}
        slug="text"
      />,
    );

    expect(screen.getByTestId("reader-lines").className).toBe("reader-lines");
  });

  it("offers more lines only while the API has them", () => {
    render(
      <ReaderLines
        initial={page("a", true)}
        slug="text"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Load more lines" }),
    ).toBeDefined();
  });

  it("appends a later page and takes its page info", () => {
    const merged = mergeLines(page("a", true), page("b", false));

    expect(merged.edges.map((edge) => edge.node.id)).toStrictEqual(["a", "b"]);
    expect(merged.pageInfo).toStrictEqual({
      endCursor: "b",
      hasNextPage: false,
    });
  });

  it("cancels the page it is reading when the reader leaves", () => {
    vi.mocked(getText).mockReturnValue(new Promise<null>(() => {}));
    const { unmount } = render(
      <ReaderLines
        initial={page("a", true)}
        slug="text"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Load more lines" }));
    const signal = vi.mocked(getText).mock.calls[0]?.[1];

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
