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

import { AttributeSection } from "./attribute-section";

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
            ...BARE_ATTRIBUTE,
            name: "look",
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
