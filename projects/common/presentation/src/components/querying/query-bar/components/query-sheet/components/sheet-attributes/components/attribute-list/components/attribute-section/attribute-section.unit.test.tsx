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
} from "../../../../../../../attribute-menu/attribute-menu.fixtures";

import { AttributeSection } from "./attribute-section";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

describe(AttributeSection, () => {
  beforeEach(() => {
    cleanup();
  });

  it("heads its attributes with a box that ticks them all", () => {
    const onTick = vi.fn<() => void>();
    render(
      <AttributeSection
        actions={{
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick,
        }}
        className="attribute-section"
        onChange={vi.fn<() => void>()}
        onToggle={vi.fn<() => void>()}
        opened={new Set()}
        renderValuePanel={renderSampleValuePanel}
        root={{
          attribute: {
            isDisabled: false,
            isFilteringRequired: false,
            name: "look",
            note: "",
            slug: "look",
          },
          beneath: undefined,
          blocked: undefined,
          box: "off",
          isDisabled: false,
          isExpanded: false,
          path: ["look"],
          place: undefined,
          trail: undefined,
        }}
        view={{
          either: undefined,
          failed: new Set(),
          index: indexAttributes(SAMPLE_ATTRIBUTES),
          limits: undefined,
          loading: new Set(),
          picked: new Set(),
          places: new Map(),
          query: { display: [], layout: "table" },
          strip: "group",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "All of look" }));

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("attribute-section").className).toBe(
      "attribute-section",
    );
    expect(screen.getByRole("checkbox", { name: "shape" })).toBeDefined();
  });
});
