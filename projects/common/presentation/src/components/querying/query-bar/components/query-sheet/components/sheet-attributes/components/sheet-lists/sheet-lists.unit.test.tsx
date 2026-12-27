import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { SheetLists } from "./sheet-lists";

import type { QueryState } from "../../../../../../query-bar.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const QUERY: QueryState = {
  display: [],
  filtering: {
    rules: [{ either: "a", field: "color", operator: "IS", values: ["red"] }],
  },
  layout: "table",
};

describe(SheetLists, () => {
  beforeEach(() => {
    cleanup();
  });

  it("goes to a value's attribute, editing the or it is part of", () => {
    const onGo = vi.fn<(path: readonly string[]) => void>();
    const onScope = vi.fn<(either?: string) => void>();
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    render(
      <SheetLists
        actions={{
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        }}
        className="sheet-lists"
        either={undefined}
        index={index}
        onChange={vi.fn<() => void>()}
        onGo={onGo}
        onScope={onScope}
        onToggle={vi.fn<() => void>()}
        opened={new Set()}
        query={QUERY}
        renderValuePanel={renderSampleValuePanel}
        strip="filter"
        view={{
          either: undefined,
          failed: new Set(),
          index,
          limits: undefined,
          loading: new Set(),
          picked: new Set(),
          places: new Map(),
          query: QUERY,
          strip: "filter",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "color: red" }));

    expect(onScope).toHaveBeenCalledExactlyOnceWith("a");
    expect(onGo).toHaveBeenCalledExactlyOnceWith(["look", "color"]);
    expect(screen.getByTestId("sheet-lists").className).toBe("sheet-lists");
  });

  it("goes to the number whose ranges are picked", () => {
    const onGo = vi.fn<(path: readonly string[]) => void>();
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    const query: QueryState = {
      display: [],
      filtering: {
        rules: [{ field: "weight-by-ten", operator: "IS", values: ["10"] }],
      },
      layout: "table",
    };
    render(
      <SheetLists
        actions={{
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        }}
        either={undefined}
        index={index}
        onChange={vi.fn<() => void>()}
        onGo={onGo}
        onScope={vi.fn<() => void>()}
        onToggle={vi.fn<() => void>()}
        opened={new Set()}
        query={query}
        renderValuePanel={renderSampleValuePanel}
        strip="filter"
        view={{
          either: undefined,
          failed: new Set(),
          index,
          limits: undefined,
          loading: new Set(),
          picked: new Set(),
          places: new Map(),
          query,
          strip: "filter",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "By ten: 10–19" }));

    expect(onGo).toHaveBeenCalledExactlyOnceWith(["look", "weight"]);
  });

  it("goes to a root's own filter, with nothing above it", () => {
    const onGo = vi.fn<(path: readonly string[]) => void>();
    const onScope = vi.fn<(either?: string) => void>();
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    const query: QueryState = {
      display: [],
      filtering: {
        rules: [{ field: "look", operator: "IS", values: ["red"] }],
      },
      layout: "table",
    };
    render(
      <SheetLists
        actions={{
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        }}
        either={undefined}
        index={index}
        onChange={vi.fn<() => void>()}
        onGo={onGo}
        onScope={onScope}
        onToggle={vi.fn<() => void>()}
        opened={new Set()}
        query={query}
        renderValuePanel={renderSampleValuePanel}
        strip="filter"
        view={{
          either: undefined,
          failed: new Set(),
          index,
          limits: undefined,
          loading: new Set(),
          picked: new Set(),
          places: new Map(),
          query,
          strip: "filter",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^look.*: red$/u }));

    expect(onGo).toHaveBeenCalledExactlyOnceWith(["look"]);
    expect(onScope).not.toHaveBeenCalled();
  });
});
