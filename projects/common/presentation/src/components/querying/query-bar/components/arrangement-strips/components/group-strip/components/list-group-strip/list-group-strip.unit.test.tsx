import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_QUERY,
  CATALOG as FIXTURE,
} from "../../../../../../query-bar.fixtures";
import { GroupStrip } from "../../group-strip";

import type {
  QueryCatalog,
  QueryState,
} from "../../../../../../query-bar.types";
import type { GroupStripProperties } from "../../group-strip";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The fixture, its Primes options arrived, under a folder of times. */
const CATALOG: QueryCatalog = {
  ...FIXTURE,
  attributes: [
    ...FIXTURE.attributes.map((attribute) =>
      attribute.slug === "primes"
        ? {
            ...attribute,
            discrete: { options: [{ name: "Two", slug: "two" }] },
          }
        : attribute,
    ),
    { name: "Date", slug: "date", strips: [] },
    { name: "Year", parents: ["date"], slug: "year", strips: ["group"] },
  ],
};

/** The same, grouping by parity and primes while the query lists none. */
const DEFAULTED: QueryCatalog = {
  ...CATALOG,
  defaultGroup: [["parity"], ["primes"]],
};

// 🔐 Private Functions

/** Every query the strip handed over, in order. */
const emitted: QueryState[] = [];

/** A button of the Group strip, by its name. */
function button(name: RegExp | string): HTMLElement {
  return within(screen.getByRole("group", { name: "Group" })).getByRole(
    "button",
    { name },
  );
}

/** The strip over a query it keeps. */
function Harness(
  properties: Readonly<
    Partial<GroupStripProperties> & {
      lists?: readonly (readonly string[])[] | undefined;
    }
  >,
): ReactNode {
  const { catalog = CATALOG, lists, ...rest } = properties;
  const [value, setValue] = useState<QueryState>(
    lists ? { ...EMPTY_QUERY, grouping: { lists } } : EMPTY_QUERY,
  );

  return (
    <GroupStrip
      {...rest}
      catalog={catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      value={value}
      listedLevels
    />
  );
}

/** The levels last handed over. */
function lists(): readonly (readonly string[])[] | undefined {
  return emitted.at(-1)?.grouping?.lists;
}

/** Opens a menu from a button. */
async function open(name: RegExp | string): Promise<HTMLElement> {
  fireEvent.click(button(name));

  return screen.findByRole("tree");
}

/** A row of a tree, by the start of its name. */
function row(tree: HTMLElement, name: RegExp): HTMLElement {
  return within(tree).getByRole("treeitem", { name });
}

/** Ticks the box of a row. */
function tick(tree: HTMLElement, name: RegExp): void {
  const [box] = within(row(tree, name)).getAllByTestId("query-option-box");

  if (box === undefined) throw new Error(`No box beside ${name.source}`);

  fireEvent.click(box);
}

describe("list group strip", () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("lists the whole tree in a level's menu, ticking what the level holds", async () => {
    render(<Harness lists={[["parity"], ["primes"]]} />);
    const tree = await open("Parity");

    expect(row(tree, /^Parity/).getAttribute("aria-checked")).toBe("true");
    expect(row(tree, /^Primes/).getAttribute("aria-checked")).toBe("false");
  });

  it("adds another group after the level picked from", async () => {
    render(<Harness lists={[["parity"], ["year"]]} />);
    tick(await open("Parity"), /^Primes/);

    expect(lists()).toStrictEqual([["parity"], ["primes"], ["year"]]);
  });

  it("loads a group's options from its facet's menu", () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();

    render(
      <Harness
        catalog={FIXTURE}
        lists={[["primes"]]}
        onLoadOptions={onLoadOptions}
      />,
    );
    fireEvent.click(button("Primes"));

    expect(onLoadOptions).toHaveBeenCalledWith("primes");
  });

  it("draws an attribute without options as a leaf, under a folder with no box", async () => {
    render(<Harness />);
    const tree = await open("Group");
    const date = row(tree, /^Date/);

    expect(within(date).queryByTestId("query-option-box")).toBeNull();
    fireEvent.click(date);

    expect(row(date, /^Year/).getAttribute("aria-expanded")).toBeNull();
  });

  it("repeats no key for two levels under one group", () => {
    const error = vi.spyOn(console, "error");

    render(<Harness lists={[["parity/even"], ["parity/odd"]]} />);

    expect(button("Parity: Even")).toBeDefined();
    expect(button("Parity: Odd")).toBeDefined();
    expect(error).not.toHaveBeenCalled();
  });

  it("removes a level, and with the last the grouping", async () => {
    render(<Harness lists={[["parity"]]} />);
    fireEvent.click(button("Parity options"));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(emitted.at(-1)?.grouping).toBeUndefined();
  });

  it("draws the default levels as one facet until a pick replaces them", async () => {
    render(<Harness catalog={DEFAULTED} />);
    const tree = await open("Group");

    expect(row(tree, /^Parity/).getAttribute("aria-checked")).toBe("false");
    tick(tree, /^Parity/);

    expect(lists()).toStrictEqual([["parity"]]);
  });

  it("collapses every default level, offering no removal", async () => {
    const onCollapseAll = vi.fn<(level: number) => void>();

    render(
      <Harness
        catalog={DEFAULTED}
        onCollapseAll={onCollapseAll}
      />,
    );
    fireEvent.click(button("Parity, Primes options"));
    const collapse = await screen.findByRole("menuitem", {
      name: "Collapse all",
    });
    const remove = screen.getByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(collapse);

    expect(onCollapseAll.mock.calls).toStrictEqual([[0], [1]]);
  });
});
