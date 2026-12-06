import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTags } from "./use-tags";

import type { UseTagsProperties } from "./use-tags.types";
import type { FilterOption } from "@codebase/presentation";

const ITEMS: FilterOption[] = [
  { data: { depth: 0, name: "Aspect" }, label: "Aspect", value: "aspect" },
  { data: { depth: 1, name: "Trine" }, label: "Trine", value: "trine" },
];

function createProperties(value: unknown): UseTagsProperties {
  return {
    cancel: vi.fn<() => void>(),
    commit: vi.fn<() => void>(),
    field: { id: "tag:type", label: "Type" },
    onValueChange: vi.fn<(value: unknown) => void>(),
    options: {
      error: false,
      hasMore: false,
      items: ITEMS,
      loading: false,
      loadMore: vi.fn<() => void>(),
      query: "",
      resolve: vi.fn<() => undefined>(),
      retry: vi.fn<() => void>(),
      setQuery: vi.fn<() => void>(),
    },
    value,
  };
}

describe(useTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTags(createProperties([])));

    expect(result.current.rows.map((row) => row.item.value)).toStrictEqual([
      "aspect",
    ]);
    expect(result.current).toStrictEqual({
      handleOpen: expect.any(Function),
      handleOptionKeyDown: expect.any(Function),
      handleRelation: expect.any(Function),
      handleSearchKeyDown: expect.any(Function),
      handleToggle: expect.any(Function),
      rows: expect.any(Array),
    });
  });

  it("adds the tags beneath a tag to the picks", () => {
    const properties = createProperties(["other"]);
    const { result } = renderHook(() => useTags(properties));

    act(() => {
      result.current.handleRelation("aspect", "leaves");
    });

    // The only tag beneath Aspect, so picking it picks Aspect in full.
    expect(properties.onValueChange).toHaveBeenCalledExactlyOnceWith([
      "aspect",
    ]);
    expect(properties.commit).toHaveBeenCalledExactlyOnceWith(["aspect"], {
      close: false,
    });
  });

  it("clears the tags beneath a tag when a parent that covers them is what the rule holds", () => {
    const properties = createProperties(["aspect"]);
    const { result } = renderHook(() => useTags(properties));

    act(() => {
      result.current.handleRelation("aspect", "leaves");
    });

    expect(properties.onValueChange).toHaveBeenCalledExactlyOnceWith([]);
  });

  it("opens a tag to list the tags beneath it", () => {
    const { result } = renderHook(() => useTags(createProperties([])));

    act(() => {
      result.current.handleOpen("aspect", true);
    });

    expect(result.current.rows.map((row) => row.item.value)).toStrictEqual([
      "aspect",
      "trine",
    ]);
  });

  it("lists no folder while a search narrows the list", () => {
    const properties = createProperties([]);
    const folder: FilterOption = {
      data: { depth: 0, folder: true, name: "Sign" },
      label: "Sign",
      value: "sign",
    };
    const { result } = renderHook(() =>
      useTags({
        ...properties,
        options: {
          ...properties.options,
          items: [folder, ...ITEMS],
          query: "a",
        },
      }),
    );

    expect(result.current.rows.map((row) => row.item.value)).toStrictEqual([
      "aspect",
      "trine",
    ]);
  });

  it("opens a folder on Space instead of ticking it, and ticks any other tag", () => {
    const properties = createProperties([]);
    const { result } = renderHook(() => useTags(properties));
    const press = (row: (typeof result.current.rows)[number]): void => {
      act(() => {
        result.current.handleOptionKeyDown(
          {
            currentTarget: document.createElement("div"),
            key: " ",
            preventDefault: vi.fn<() => void>(),
          } as unknown as Parameters<
            typeof result.current.handleOptionKeyDown
          >[0],
          row,
        );
      });
    };
    const [aspect] = result.current.rows;

    if (aspect === undefined) {
      throw new Error("The list has no rows");
    }

    press({ ...aspect, isFolder: true });

    expect(result.current.rows).toHaveLength(2);
    expect(properties.onValueChange).not.toHaveBeenCalled();

    press(aspect);

    expect(properties.onValueChange).toHaveBeenCalledWith(["aspect"]);
  });

  it("writes a tick at once, picking a tag whose every tag beneath is picked", () => {
    const properties = createProperties([]);
    const { result } = renderHook(() => useTags(properties));

    act(() => {
      result.current.handleToggle("trine");
    });

    expect(properties.onValueChange).toHaveBeenCalledWith(["aspect"]);
    expect(properties.commit).toHaveBeenCalledWith(["aspect"], {
      close: false,
    });
  });

  it("without cascading, adds a tag to the picks and removes it when picked", () => {
    const added = createProperties(["aspect"]);
    const { result } = renderHook(() => useTags({ ...added, cascade: false }));

    act(() => {
      result.current.handleToggle("trine");
    });

    expect(added.onValueChange).toHaveBeenCalledWith(["aspect", "trine"]);

    act(() => {
      result.current.handleToggle("aspect");
    });

    expect(added.onValueChange).toHaveBeenLastCalledWith([]);
  });

  describe("the picks a relation toggles", () => {
    const option = (value: string, depth: number): FilterOption => ({
      data: { depth, name: value },
      label: value,
      value,
    });
    const tree = [
      option("aspect", 0),
      option("major", 1),
      option("square", 2),
      option("trine", 2),
      option("minor", 1),
      option("quintile", 2),
    ];
    const leaves = ["square", "trine", "quintile"];

    function relate(
      picks: { cascade?: boolean; value: unknown },
      relation: "descendants" | "leaves",
      id = "aspect",
    ): unknown {
      const properties = {
        ...createProperties(picks.value),
        cascade: picks.cascade ?? true,
        options: { ...createProperties(picks.value).options, items: tree },
      };
      const { result } = renderHook(() => useTags(properties));

      act(() => {
        result.current.handleRelation(id, relation);
      });

      return vi.mocked(properties.onValueChange).mock.lastCall?.[0];
    }

    it("adds every tag of a relation when some are not picked", () => {
      expect(relate({ value: ["square"] }, "leaves")).toStrictEqual(["aspect"]);
    });

    it("clears the descendants when a covering parent holds the pick", () => {
      expect(relate({ value: ["aspect"] }, "descendants")).toStrictEqual([]);
    });

    it("clears only the leaves a parent covered", () => {
      expect(relate({ value: ["aspect"] }, "leaves")).toStrictEqual([]);
    });

    it("toggles the listed picks alone when picks do not cascade", () => {
      expect(
        relate({ cascade: false, value: ["major"] }, "leaves"),
      ).toStrictEqual(["major", ...leaves]);
      expect(
        relate({ cascade: false, value: ["major", ...leaves] }, "leaves"),
      ).toStrictEqual(["major"]);
    });

    it("clears every leaf when all are picked one by one", () => {
      expect(relate({ value: leaves }, "leaves")).toStrictEqual([]);
    });

    it("picks a whole level from nothing", () => {
      expect(relate({ value: [] }, "leaves")).toStrictEqual(["aspect"]);
    });

    it("opens the branches that are picked or hold a pick, and no leaf", () => {
      const properties = createProperties(["square"]);
      const { result } = renderHook(() =>
        useTags({
          ...properties,
          options: { ...properties.options, items: tree },
        }),
      );

      expect(result.current.rows.map((row) => row.item.value)).toStrictEqual([
        "aspect",
        "major",
        "square",
        "trine",
        "minor",
      ]);
    });
  });

  describe("the focus a key moves", () => {
    function createRow(list: HTMLElement, name: string): HTMLElement {
      const row = document.createElement("div");

      row.setAttribute("role", "option");
      row.tabIndex = 0;
      row.textContent = name;
      list.append(row);

      return row;
    }

    function pressDown(element: HTMLElement): void {
      const { result } = renderHook(() => useTags(createProperties([])));

      result.current.handleSearchKeyDown({
        currentTarget: element,
        key: "ArrowDown",
        preventDefault: vi.fn<() => void>(),
      } as unknown as Parameters<typeof result.current.handleSearchKeyDown>[0]);
    }

    it("moves from outside the rows to the first row", () => {
      const list = document.createElement("div");

      list.dataset["testid"] = "filter-tag-editor";
      document.body.replaceChildren(list);

      const first = createRow(list, "aspect");
      const search = document.createElement("input");

      createRow(list, "trine");
      list.append(search);
      pressDown(search);

      expect(document.activeElement).toBe(first);
    });

    it("looks among the siblings when the list is not the tag editor", () => {
      const parent = document.createElement("div");
      const search = document.createElement("input");
      const first = createRow(parent, "aspect");

      parent.append(search);
      document.body.replaceChildren(parent);
      pressDown(search);

      expect(document.activeElement).toBe(first);
    });

    it("does nothing for an element with no list", () => {
      const orphan = document.createElement("div");

      document.body.replaceChildren();
      pressDown(orphan);

      expect(document.activeElement).toBe(document.body);
    });

    it("moves focus a number of rows along the list from a row", () => {
      const { result } = renderHook(() => useTags(createProperties([])));
      const list = document.createElement("div");

      list.dataset["testid"] = "filter-tag-editor";
      document.body.replaceChildren(list);

      const first = createRow(list, "aspect");
      const second = createRow(list, "trine");
      const [row] = result.current.rows;

      if (row === undefined) {
        throw new Error("The list has no rows");
      }

      result.current.handleOptionKeyDown(
        {
          currentTarget: first,
          key: "ArrowDown",
          preventDefault: vi.fn<() => void>(),
        } as unknown as Parameters<
          typeof result.current.handleOptionKeyDown
        >[0],
        row,
      );

      expect(document.activeElement).toBe(second);
    });
  });
});
