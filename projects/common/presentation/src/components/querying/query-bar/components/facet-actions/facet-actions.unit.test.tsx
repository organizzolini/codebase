import {
  renderHook,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryStrip } from "../../../query-strip/query-strip";
import { SAMPLE_ATTRIBUTES } from "../attribute-menu/attribute-menu.fixtures";

import { FacetActions } from "./facet-actions";

import type { QueryFilterRule, QueryState } from "../../query-bar.types";
import type { QueryFacetSource } from "./facet-actions.types";
import type { ReactNode } from "react";
import { useAttributeIndex } from "../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const EMPTY: QueryState = { display: [], layout: "table" };
const RED = { field: "color", operator: "IS", values: ["red"] } as const;
const OPEN = { field: "status", operator: "IS", values: ["open"] } as const;
const emitted: QueryState[] = [];

type Extras = Partial<
  Pick<QueryFacetSource, "onCollapseAll" | "onExpandAll" | "onOr" | "onRemove">
> & { isSheet?: boolean };

/** A strip of facets opening their actions from their names, over a kept query. */
function Harness(
  properties: Readonly<{
    extras?: Extras;
    initial: QueryState;
    strip: "filter" | "group" | "sort";
  }>,
): ReactNode {
  const { extras = {}, strip } = properties;
  const [query, setQuery] = useState(properties.initial);
  const names = {
    filter: query.filtering?.rules.map(({ field }) => field),
    group: query.grouping?.levels,
    sort: query.sorting?.levels.map(({ field }) => field),
  }[strip];

  return (
    <QueryStrip
      model={{
        facets: (names ?? []).map((name, at) => ({
          actions: {
            ...extras,
            at,
            index: indexAttributes(SAMPLE_ATTRIBUTES),
            onChange: (next: QueryState) => {
              emitted.push(next);
              setQuery(next);
            },
            query,
            strip,
          },
          key: name,
          label: name,
        })),
        icon: null,
        title: "Strip",
      }}
    />
  );
}

const rules = (...list: QueryFilterRule[]): QueryState => ({
  ...EMPTY,
  filtering: { rules: list },
});
const grouped = (...levels: string[]): QueryState => ({
  ...EMPTY,
  grouping: { levels },
});

async function focused(name: string): Promise<void> {
  await waitFor(() => {
    expect(document.activeElement?.getAttribute("aria-label")).toBe(name);
  });
}

/** The open menu's items, a disabled one marked. */
function items(): string[] {
  return screen
    .getAllByRole("menuitem")
    .map(
      (item) =>
        `${item.textContent}${item.getAttribute("aria-disabled") === "true" ? " (off)" : ""}`,
    );
}

async function open(name: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name }));

  return screen.findByRole("menu");
}

function pick(name: string): void {
  fireEvent.click(screen.getByRole("menuitem", { name }));
}

describe(FacetActions, () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("draws Select's actions from the options it is given", async () => {
    render(
      <FacetActions
        className="facet-actions"
        label="color"
        options={{}}
        strip="select"
        trigger={<button type="button">color</button>}
      />,
    );
    const menu = await open("color");

    expect(menu.className).toContain("facet-actions");
  });

  it("offers a group facet's actions in order, moves disabled at an end", async () => {
    render(
      <Harness
        extras={{
          onCollapseAll: vi.fn<() => void>(),
          onExpandAll: vi.fn<() => void>(),
        }}
        initial={grouped("color", "shape")}
        strip="group"
      />,
    );
    await open("color");

    expect(items()).toStrictEqual([
      "Collapse all",
      "Expand all",
      "Move left (off)",
      "Move right",
      "Only",
      "Remove",
    ]);
  });

  it("shows Collapse all and Expand all only when given, and calls them", async () => {
    const onExpandAll = vi.fn<() => void>();
    render(
      <Harness
        extras={{ onExpandAll }}
        initial={grouped("color")}
        strip="group"
      />,
    );
    await open("color");

    expect(items()).toStrictEqual([
      "Expand all",
      "Move left (off)",
      "Move right (off)",
      "Only (off)",
      "Remove",
    ]);

    pick("Expand all");

    expect(onExpandAll).toHaveBeenCalledTimes(1);
    expect(emitted).toStrictEqual([]);
  });

  it("leaves Remove out of a required facet", async () => {
    render(
      <Harness
        initial={grouped("kind", "color")}
        strip="group"
      />,
    );
    await open("kind");

    expect(items()).toStrictEqual(["Move left (off)", "Move right", "Only"]);
  });

  it("moves a level, keeping the focus on its name", async () => {
    render(
      <Harness
        initial={grouped("color", "shape")}
        strip="group"
      />,
    );
    await open("color");
    pick("Move right");

    expect(emitted.at(-1)?.grouping?.levels).toStrictEqual(["shape", "color"]);

    await focused("color");
  });

  it("reverses a sort, naming the order it goes to", async () => {
    render(
      <Harness
        initial={{
          ...EMPTY,
          sorting: { levels: [{ field: "color", order: "ASCENDING" }] },
        }}
        strip="sort"
      />,
    );
    await open("color");

    expect(items()[0]).toBe("Descending");

    pick("Descending");

    expect(emitted.at(-1)?.sorting?.levels[0]?.order).toBe("DESCENDING");

    await focused("color");
    await open("color");

    expect(items()[0]).toBe("Ascending");
  });

  it("removes a facet, and moves the focus to the next one", async () => {
    const onRemove = vi.fn<() => void>();
    render(
      <Harness
        extras={{ onRemove }}
        initial={grouped("color", "shape", "finish")}
        strip="group"
      />,
    );
    await open("shape");
    pick("Remove");

    expect(emitted.at(-1)?.grouping?.levels).toStrictEqual(["color", "finish"]);
    expect(onRemove).toHaveBeenCalledTimes(1);

    await focused("finish");
  });

  it("keeps only one facet", async () => {
    render(
      <Harness
        initial={rules(RED, OPEN, { ...RED, field: "shape" })}
        strip="filter"
      />,
    );
    await open("color");
    pick("Only");

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([RED, OPEN]);

    await focused("color");
  });

  it("offers a required filter neither Or… nor Remove", async () => {
    render(
      <Harness
        extras={{ onOr: vi.fn<() => void>() }}
        initial={rules(OPEN, RED)}
        strip="filter"
      />,
    );
    await open("status");

    expect(items()).toStrictEqual(["Only"]);
  });

  it("offers the search box's filter no Or…", async () => {
    render(
      <Harness
        extras={{ onOr: vi.fn<() => void>() }}
        initial={rules({ ...RED, either: "search" })}
        strip="filter"
      />,
    );
    await open("color");

    expect(items()).toStrictEqual(["Only", "Remove"]);
  });

  it("names a filter with an either, and tells which to open", async () => {
    const onOr = vi.fn<(either: string, field: string) => void>();
    render(
      <Harness
        extras={{ onOr }}
        initial={rules(RED)}
        strip="filter"
      />,
    );
    await open("color");

    expect(items()).toStrictEqual(["Or…", "Only (off)", "Remove"]);

    pick("Or…");

    expect(onOr).toHaveBeenCalledExactlyOnceWith("or-1", "color");
    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { ...RED, either: "or-1" },
    ]);
  });

  it("moves up and down in a sheet, with rows a finger can press", async () => {
    render(
      <Harness
        extras={{ isSheet: true }}
        initial={grouped("color", "shape")}
        strip="group"
      />,
    );
    await open("color");

    expect(items().slice(0, 2)).toStrictEqual(["Move up (off)", "Move down"]);
    expect(screen.getByRole("menuitem", { name: "Only" }).className).toContain(
      "min-h-11",
    );
  });

  it("opens and acts by keyboard, returning the focus on Escape", async () => {
    render(
      <Harness
        initial={grouped("color", "shape")}
        strip="group"
      />,
    );
    const name = screen.getByRole("button", { name: "color" });

    name.focus();
    fireEvent.keyDown(name, { key: "ArrowDown" });
    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "Escape" });

    await focused("color");
    expect(emitted).toStrictEqual([]);
  });
});
