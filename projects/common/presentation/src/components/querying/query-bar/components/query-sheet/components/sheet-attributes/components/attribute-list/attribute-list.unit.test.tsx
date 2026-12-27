import {
  renderHook,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../../../attribute-menu/attribute-menu.fixtures";

import { AttributeList } from "./attribute-list";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

describe(AttributeList, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and goes to a root by its shortcut", () => {
    const onGo = vi.fn<(path: readonly string[]) => void>();
    render(
      <AttributeList
        actions={{
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        }}
        className="attribute-list"
        onChange={vi.fn<() => void>()}
        onGo={onGo}
        onToggle={vi.fn<() => void>()}
        opened={new Set()}
        renderValuePanel={renderSampleValuePanel}
        view={{
          either: undefined,
          failed: new Set(),
          index: indexAttributes(SAMPLE_ATTRIBUTES),
          limits: undefined,
          loading: new Set(),
          picked: new Set(),
          places: new Map(),
          query: { display: [], layout: "table" },
          strip: "sort",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to origin" }));

    expect(onGo).toHaveBeenCalledWith(["origin"]);
    expect(screen.getByTestId("attribute-list").className).toBe(
      "attribute-list",
    );
    expect(screen.getAllByTestId("attribute-section")).not.toHaveLength(0);
  });
});
