import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_FILTER_LABELS } from "@codebase/presentation";

import {
  FilterTagEditor,
  type FilterTagEditorProperties,
} from "./filter-tag-editor";

import type { FilterOption } from "@codebase/presentation";

const ITEMS: FilterOption[] = [
  { data: { depth: 0 }, label: "Aspect", value: "aspect" },
  { data: { depth: 1 }, label: "Compound Aspect", value: "compound" },
  { label: "Ingress", value: "ingress" },
];

function createProperties(value?: unknown): FilterTagEditorProperties {
  return {
    autoFocusProps: { autoFocus: false, ref: vi.fn<() => void>() },
    back: vi.fn<() => void>(),
    cancel: vi.fn<() => void>(),
    commit: vi.fn<() => void>(),
    field: { id: "tag:type", label: "Type", options: ITEMS },
    host: "amend",
    labels: DEFAULT_FILTER_LABELS,
    onValueChange: vi.fn<(value: unknown) => void>(),
    operator: { label: "is none of", value: "is_none_of" },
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

describe(FilterTagEditor, () => {
  it("applies its class name", () => {
    render(
      <FilterTagEditor
        {...createProperties()}
        className="filter-tag-editor"
      />,
    );

    expect(screen.getByTestId("filter-tag-editor").className).toBe(
      "filter-tag-editor",
    );
  });

  it("shows a picked parent without ticking its unpicked descendants", () => {
    render(<FilterTagEditor {...createProperties(["aspect"])} />);

    expect(
      screen
        .getByRole("checkbox", { name: "Pick Aspect" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    expect(
      screen
        .getByRole("treeitem", { name: "Compound Aspect" })
        .getAttribute("aria-selected"),
    ).toBe("false");
  });

  it("picks a child independently and preserves hidden values", () => {
    const properties = createProperties(["aspect", "hidden"]);

    render(<FilterTagEditor {...properties} />);
    fireEvent.click(screen.getByRole("treeitem", { name: "Compound Aspect" }));

    expect(properties.onValueChange).toHaveBeenCalledWith([
      "aspect",
      "hidden",
      "compound",
    ]);
    expect(properties.commit).toHaveBeenCalledWith(
      ["aspect", "hidden", "compound"],
      {
        close: false,
      },
    );
  });

  it("updates the checked rows when the value changes elsewhere", () => {
    const properties = createProperties(["aspect"]);
    const { rerender } = render(<FilterTagEditor {...properties} />);

    rerender(
      <FilterTagEditor
        {...properties}
        value={["compound"]}
      />,
    );

    expect(
      screen
        .getByRole("checkbox", { name: "Pick Aspect" })
        .getAttribute("aria-checked"),
    ).toBe("false");
    expect(
      screen
        .getByRole("treeitem", { name: "Compound Aspect" })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  it("does not offer a checkbox on a non-filterable folder", () => {
    const properties = createProperties();
    properties.field.options = [
      { data: { depth: 0, folder: true }, label: "Folder", value: "folder" },
      { data: { depth: 1 }, label: "Child", value: "child" },
    ];

    render(<FilterTagEditor {...properties} />);

    expect(screen.queryByRole("checkbox", { name: "Pick Folder" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Filter by tags beneath Folder" }),
    ).toBeDefined();
  });

  it("keeps both paths of a shared tag in sync", () => {
    const properties = createProperties(["shared"]);
    properties.field.options = [
      { data: { depth: 0 }, label: "First parent", value: "first" },
      {
        data: { alsoUnder: ["Second parent"], depth: 1 },
        keywords: ["Shared", "First parent / Shared"],
        label: "Shared",
        value: "shared",
      },
      { data: { depth: 0 }, label: "Second parent", value: "second" },
      {
        data: { alsoUnder: ["First parent"], depth: 1 },
        keywords: ["Shared", "Second parent / Shared"],
        label: "Shared",
        value: "shared",
      },
    ];

    render(<FilterTagEditor {...properties} />);
    const rows = screen.getAllByRole("treeitem", { name: /^Shared/u });

    expect(rows.map((row) => row.getAttribute("aria-selected"))).toStrictEqual([
      "true",
      "true",
    ]);

    fireEvent.click(rows[0] ?? document.body);

    expect(properties.commit).toHaveBeenCalledWith([], { close: false });
  });

  it("offers the field root when it is filterable", () => {
    const properties = createProperties();
    properties.field.selectable = true;
    properties.field.description = "Type description";
    properties.field.icon = "Type icon";

    render(<FilterTagEditor {...properties} />);

    expect(screen.getByText("Type description")).toBeDefined();
    expect(screen.getByText("Type icon")).toBeDefined();

    fireEvent.click(screen.getByRole("checkbox", { name: "Pick Type" }));

    expect(properties.commit).toHaveBeenCalledWith(["type"], { close: false });
  });

  it("cancels the editor on Escape", () => {
    const properties = createProperties();
    render(<FilterTagEditor {...properties} />);
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Search Type" }), {
      key: "Escape",
    });

    expect(properties.cancel).toHaveBeenCalledTimes(1);
  });
});
