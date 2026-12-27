import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";
import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { AttributeEntry } from "./attribute-entry";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const onToggle = vi.fn<(path: readonly string[], slug: string) => void>();

const show = (opened: ReadonlySet<string>): void => {
  const index = indexAttributes(SAMPLE_ATTRIBUTES);

  render(
    <AttributeEntry
      actions={{
        onBack: vi.fn<() => void>(),
        onLost: vi.fn<() => void>(),
        onOpen: vi.fn<() => void>(),
        onTick: vi.fn<() => void>(),
      }}
      className="attribute-entry"
      onChange={vi.fn<() => void>()}
      onToggle={onToggle}
      opened={opened}
      renderValuePanel={renderSampleValuePanel}
      row={{
        attribute: {
          ...BARE_ATTRIBUTE,
          name: "shape",
          slug: "shape",
        },
        beneath: undefined,
        blocked: undefined,
        box: "off",
        isDisabled: false,
        isExpanded: false,
        path: ["look", "shape"],
        place: undefined,
        trail: undefined,
      }}
      view={{
        either: undefined,
        failed: new Set(),
        index,
        limits: undefined,
        loading: new Set(),
        picked: new Set(),
        places: new Map(),
        query: { display: [], layout: "table" },
        strip: "filter",
      }}
    />,
  );
};

describe(AttributeEntry, () => {
  beforeEach(() => {
    cleanup();
    onToggle.mockClear();
  });

  it("applies its class name and opens by its name", () => {
    show(new Set());
    fireEvent.click(screen.getByRole("button", { name: "shape, values" }));

    expect(onToggle).toHaveBeenCalledWith(["look", "shape"], "shape");
    expect(screen.getByTestId("attribute-entry").className).toBe(
      "attribute-entry",
    );
  });

  it("shuts on Escape from inside, taking the focus back to its row", () => {
    show(new Set(["look-shape"]));
    fireEvent.keyDown(screen.getByRole("checkbox", { name: "round" }), {
      key: "Escape",
    });

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "shape, values",
    );
  });

  it("leaves Escape to what is around it while shut", () => {
    show(new Set());
    fireEvent.keyDown(screen.getByRole("button", { name: "shape, values" }), {
      key: "Escape",
    });

    expect(onToggle).not.toHaveBeenCalled();
  });
});
