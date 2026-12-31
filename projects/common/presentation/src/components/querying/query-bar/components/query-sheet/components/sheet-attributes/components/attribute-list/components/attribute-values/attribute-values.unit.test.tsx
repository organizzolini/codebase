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

import { AttributeValues } from "./attribute-values";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const onOpen = vi.fn<(slug: string) => void>();
const onTick = vi.fn<() => void>();

const show = (
  slug: string,
  { failed = [] as string[], loading = [] as string[] } = {},
): void => {
  // `finish` is left with no values of its own.
  const index = indexAttributes(
    SAMPLE_ATTRIBUTES.filter(({ slug: held }) => held !== "matte").map(
      (attribute) =>
        attribute.slug === "gold"
          ? {
              ...attribute,
              parents: [{ order: 1, slug: "color" }],
              section: "Metals",
            }
          : attribute,
    ),
  );

  render(
    <AttributeValues
      actions={{
        onBack: vi.fn<() => void>(),
        onLost: vi.fn<() => void>(),
        onOpen: vi.fn<() => void>(),
        onTick,
      }}
      className="attribute-values"
      onChange={vi.fn<() => void>()}
      onOpen={onOpen}
      renderValuePanel={renderSampleValuePanel}
      row={{
        attribute: {
          ...BARE_ATTRIBUTE,
          name: slug,
          slug,
          valueType: slug === "weight" ? "NUMBER" : "CATEGORY",
        },
        beneath: undefined,
        blocked: undefined,
        box: undefined,
        isDisabled: false,
        isExpanded: true,
        path: ["look", slug],
        place: undefined,
        trail: undefined,
      }}
      view={{
        either: undefined,
        failed: new Set(failed),
        index,
        limits: undefined,
        loading: new Set(loading),
        picked: new Set(),
        places: new Map(),
        query: { display: [], layout: "table" },
        strip: "filter",
      }}
    />,
  );
};

describe(AttributeValues, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the values as chips that tick, and applies its class name", () => {
    show("color");
    fireEvent.click(screen.getByRole("checkbox", { name: "red" }));

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("attribute-values").className).toBe(
      "attribute-values",
    );
  });

  it("heads the values of a section", () => {
    show("color");

    expect(screen.getByTestId("query-menu-heading").textContent).toBe("Metals");
  });

  it("draws a typed attribute's inputs", () => {
    show("weight");

    expect(screen.getByTestId("value-panel")).toBeDefined();
  });

  it.each([
    ["finish", {}, "No values"],
    ["color", { loading: ["color"] }, "Loading…"],
  ])("says why %s has none to tick", (slug, state, text) => {
    show(slug, state);

    expect(screen.getByText(text)).toBeDefined();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("reads failed values again", () => {
    show("color", { failed: ["color"] });
    fireEvent.click(
      screen.getByRole("button", { name: "Could not load. Retry" }),
    );

    expect(onOpen).toHaveBeenCalledWith("color");
  });
});
