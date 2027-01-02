import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../../../query-bar.fixtures";

import { ViewStrip } from "./view-strip";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";

// 🔐 Private Constants

/** A click the browser keeps, by what is held or which button. */
const BROWSER_CLICKS = [
  { ctrlKey: true },
  { metaKey: true },
  { shiftKey: true },
];

// 🔐 Private Functions

/** Opens the view menu over linked views, returning a row's link. */
async function openLink(name: string): Promise<{
  link: HTMLAnchorElement | null;
  onChange: (next: QueryState) => void;
}> {
  const onChange = vi.fn<(next: QueryState) => void>();

  render(
    <ViewStrip
      catalog={CATALOG}
      onChange={onChange}
      toHref={(next) => `?view=${next.viewing?.view}`}
      value={EMPTY_QUERY}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "View" }));
  const row = await screen.findByRole("treeitem", { name });

  return { link: row.querySelector("a"), onChange };
}

describe(ViewStrip, () => {
  it("draws each view's row as a link to what picking it sets", async () => {
    const { link } = await openLink("Detail");

    expect(link?.getAttribute("href")).toBe("?view=detail");
  });

  it("asks for the links only as the menu opens, so they are never stale", async () => {
    const toHref = vi.fn<(next: QueryState) => string>(() => "?now");
    render(
      <ViewStrip
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        toHref={toHref}
        value={EMPTY_QUERY}
      />,
    );

    expect(toHref).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const row = await screen.findByRole("treeitem", { name: "Detail" });

    expect(row.querySelector("a")?.getAttribute("href")).toBe("?now");
  });

  it("picks on a plain click, without following the link", async () => {
    const { link, onChange } = await openLink("Detail");
    const isFollowed = fireEvent.click(link ?? document.body);

    expect(isFollowed).toBe(false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      viewing: { view: "detail" },
    });
  });

  it.each(BROWSER_CLICKS)(
    "leaves a click with %j to the browser",
    async (keys) => {
      const { link, onChange } = await openLink("Detail");
      const isFollowed = fireEvent.click(link ?? document.body, keys);

      expect(isFollowed).toBe(true);
      expect(onChange).not.toHaveBeenCalled();
    },
  );

  it("picks from the keyboard, as a plain click does", async () => {
    const { onChange } = await openLink("Detail");

    fireEvent.keyDown(screen.getByRole("treeitem", { name: "Detail" }), {
      key: "Enter",
    });

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      viewing: { view: "detail" },
    });
  });

  it("draws nothing over a catalog that lists no views", () => {
    const { container } = render(
      <ViewStrip
        catalog={{ ...CATALOG, views: [] }}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={EMPTY_QUERY}
      />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it("ticks a view the link names but the catalog lacks, so a pick clears it", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <ViewStrip
        catalog={{ ...CATALOG, views: [] }}
        onChange={onChange}
        value={{ ...EMPTY_QUERY, viewing: { view: "gone" } }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const row = await screen.findByRole("treeitem", { name: "gone" });

    expect(row.getAttribute("aria-selected")).toBe("true");

    fireEvent.click(row);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(EMPTY_QUERY);
  });

  it("draws no links without toHref", async () => {
    render(
      <ViewStrip
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={EMPTY_QUERY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "View" }));

    const tree = await screen.findByRole("tree");

    expect(tree.querySelector("a")).toBeNull();
  });
});
