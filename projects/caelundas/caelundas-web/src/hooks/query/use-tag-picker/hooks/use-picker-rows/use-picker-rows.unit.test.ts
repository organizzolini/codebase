import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerRows } from "./use-picker-rows";

function createRow(list: HTMLElement, name: string): HTMLElement {
  const row = document.createElement("div");

  row.setAttribute("role", "option");
  row.tabIndex = 0;
  row.textContent = name;
  list.append(row);

  return row;
}

/**
 * A tag list of two rows, as the editor draws it.
 */
function renderRows(): {
  first: HTMLElement;
  list: HTMLElement;
  second: HTMLElement;
} {
  const list = document.createElement("div");

  list.dataset["testid"] = "filter-tag-editor";
  document.body.replaceChildren(list);

  return {
    first: createRow(list, "aspect"),
    list,
    second: createRow(list, "trine"),
  };
}

const { focusSibling } = renderHook(() => usePickerRows()).result.current;

describe(usePickerRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerRows());

    expect(result.current).toStrictEqual({
      focusSibling: expect.any(Function) as unknown,
      withoutFolders: expect.any(Function) as unknown,
    });
  });

  it("moves focus a number of rows along the list", () => {
    const { first, second } = renderRows();

    focusSibling(first, 1);

    expect(document.activeElement).toBe(second);
  });

  it("looks among the siblings when the list is not the tag editor", () => {
    const parent = document.createElement("div");
    const first = createRow(parent, "aspect");
    const second = createRow(parent, "trine");

    document.body.replaceChildren(parent);
    focusSibling(first, 1);

    expect(document.activeElement).toBe(second);
  });

  it("does nothing for an element with no list", () => {
    const orphan = document.createElement("div");

    document.body.replaceChildren();
    focusSibling(orphan, 1);

    expect(document.activeElement).toBe(document.body);
  });

  it("moves focus from outside the rows to the first row", () => {
    const { first, list } = renderRows();
    const search = document.createElement("input");

    list.append(search);
    focusSibling(search, 0);

    expect(document.activeElement).toBe(first);
  });
});
