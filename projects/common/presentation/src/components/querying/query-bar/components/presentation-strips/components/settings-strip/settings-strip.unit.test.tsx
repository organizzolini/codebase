import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../../../query-bar.fixtures";

import { SettingsStrip } from "./settings-strip";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryMenuNode } from "../../../../../query-menu-tree/query-menu-tree.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** A caller's rows: a box, a branch and a row of buttons. */
const ITEMS: readonly QueryMenuNode[] = [
  { label: "Stars", value: "stars" },
  {
    checkable: "leaves",
    children: [
      { label: "Aries", value: "aries" },
      { label: "Leo", value: "leo" },
    ],
    label: "Figures",
    value: "figures",
  },
  {
    input: {
      kind: "buttons",
      label: "Symbols",
      onValueChange: vi.fn<(value: string) => void>(),
      options: [{ label: "Emojis", value: "emojis" }],
      value: "glyphs",
    },
    label: "Symbols",
    value: "symbols",
  },
];

// 🔐 Private Functions

/** Opens the strip's menu over a query, with what its changes call. */
async function openDisplay(picked: readonly string[] = []): Promise<{
  onChange: (next: QueryState) => void;
  onPick: (slugs: readonly string[]) => void;
  tree: HTMLElement;
}> {
  const onChange = vi.fn<(next: QueryState) => void>();
  const onPick = vi.fn<(slugs: readonly string[]) => void>();

  render(
    <SettingsStrip
      catalog={CATALOG}
      items={ITEMS}
      onChange={onChange}
      onPick={onPick}
      picked={picked}
      value={{ ...EMPTY_QUERY, display: ["compact"] }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));

  return { onChange, onPick, tree: await screen.findByRole("tree") };
}

/** A row of the tree, by the start of its name. */
function row(tree: HTMLElement, name: RegExp): HTMLElement {
  return within(tree).getByRole("treeitem", { name });
}

describe(SettingsStrip, () => {
  it("ticks what the caller picked beside its own", async () => {
    const { tree } = await openDisplay(["stars"]);

    expect(row(tree, /^Stars/).getAttribute("aria-checked")).toBe("true");
    expect(row(tree, /^Compact/).getAttribute("aria-checked")).toBe("true");
  });

  it("hands a caller's row ticked or cleared to onPick alone", async () => {
    const { onChange, onPick, tree } = await openDisplay(["stars"]);

    fireEvent.click(row(tree, /^Stars/));

    expect(onPick).toHaveBeenCalledExactlyOnceWith(["stars"]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("draws a branch's rows in a column beside it", async () => {
    const { tree } = await openDisplay();

    fireEvent.click(row(tree, /^Figures/));

    expect(
      within(within(tree).getByRole("group", { name: "Figures" })).getAllByRole(
        "treeitem",
      ),
    ).toStrictEqual([row(tree, /^Aries/), row(tree, /^Leo/)]);
  });

  it("hands every row a branch's box takes to onPick at once", async () => {
    const { onChange, onPick, tree } = await openDisplay();

    fireEvent.click(
      within(row(tree, /^Figures/)).getByTestId("query-option-box"),
    );

    expect(onPick).toHaveBeenCalledExactlyOnceWith(["aries", "leo"]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("hands a display ticked to onChange alone, without the caller's", async () => {
    const { onChange, onPick, tree } = await openDisplay(["stars"]);

    fireEvent.click(row(tree, /^Notes/));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      display: ["compact", "notes"],
    });
    expect(onPick).not.toHaveBeenCalled();
  });

  it("keeps its own rows in a section beside the caller's, open first", async () => {
    const { tree } = await openDisplay();
    const display = within(tree).getByRole("group", { name: "Display" });

    expect(row(tree, /^Display/).getAttribute("aria-expanded")).toBe("true");
    expect(row(display, /^Compact/)).toBeDefined();
    expect(
      within(display).queryByRole("treeitem", { name: /^Stars/ }),
    ).toBeNull();
  });

  it("lists its rows alone in one column where the caller adds none", async () => {
    render(
      <SettingsStrip
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={EMPTY_QUERY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    const tree = await screen.findByRole("tree");

    expect(row(tree, /^Compact/)).toBeDefined();
    expect(
      within(tree).queryByRole("treeitem", { name: /^Display/ }),
    ).toBeNull();
  });

  it("opens from outside, until it is told to close", async () => {
    const onClose = vi.fn<() => void>();
    const draw = (isOpen: boolean): ReactNode => (
      <SettingsStrip
        catalog={CATALOG}
        isOpen={isOpen}
        items={ITEMS}
        onChange={vi.fn<(next: QueryState) => void>()}
        onClose={onClose}
        value={EMPTY_QUERY}
      />
    );
    const { rerender } = render(draw(true));

    await screen.findByRole("tree");
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(draw(false));

    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
  });

  it("leaves a row holding an input to its input", async () => {
    const { onChange, onPick, tree } = await openDisplay();

    fireEvent.click(row(tree, /^Symbols/));

    expect(onPick).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a caller's row apart from a display sharing its value", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const onPick = vi.fn<(slugs: readonly string[]) => void>();

    render(
      <SettingsStrip
        catalog={CATALOG}
        items={[{ label: "Mine", value: "compact" }]}
        onChange={onChange}
        onPick={onPick}
        picked={["compact"]}
        value={EMPTY_QUERY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    const tree = await screen.findByRole("tree");

    expect(row(tree, /^Mine/).getAttribute("aria-checked")).toBe("true");
    expect(row(tree, /^Compact/).getAttribute("aria-checked")).toBe("false");

    fireEvent.click(row(tree, /^Compact/));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      display: ["compact"],
    });
    expect(onPick).not.toHaveBeenCalled();
  });
});
