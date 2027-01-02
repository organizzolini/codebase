import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { AttributeState } from "./attribute-state";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

describe(AttributeState, () => {
  beforeEach(() => {
    cleanup();
  });

  it.each([
    ["filter", ["look", "color", "red"], "filtering"],
    ["group", ["look", "shape"], "grouping"],
  ] as const)("writes a tick in %s", (strip, path, key) => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      <AttributeState
        idPrefix="found"
        index={INDEX}
        onChange={onChange}
        query={{ display: [], layout: "table" }}
        search={path.at(-1) ?? ""}
        strip={strip}
      >
        {({ ids, onTick, view }) => (
          <button
            onClick={() => {
              onTick({
                attribute: INDEX.attributes.get("look") ?? {
                  ...BARE_ATTRIBUTE,
                  name: "look",
                  slug: "look",
                },
                beneath: undefined,
                blocked: undefined,
                box: "off",
                isDisabled: false,
                isExpanded: undefined,
                path,
                place: undefined,
                trail: undefined,
              });
            }}
            type="button"
          >
            {view.strip} {ids.join(",")}
          </button>
        )}
      </AttributeState>,
    );
    const button = screen.getByRole("button");

    fireEvent.click(button);

    expect(button.textContent).toBe(`${strip} found-${path.join("-")}`);
    expect(onChange.mock.lastCall?.[0][key]).toBeDefined();
  });

  it("writes nothing for a tick that changes nothing", () => {
    const onChange = vi.fn<(query: QueryState) => void>();
    const row = {
      attribute: {
        ...BARE_ATTRIBUTE,
        isDisabled: true,
        name: "texture",
        slug: "texture",
      },
      beneath: undefined,
      blocked: undefined,
      box: undefined,
      isDisabled: true,
      isExpanded: undefined,
      path: ["record", "texture"],
      place: undefined,
      trail: undefined,
    };
    render(
      <AttributeState
        idPrefix="found"
        index={INDEX}
        onChange={onChange}
        query={{ display: [], layout: "table" }}
        search=""
        strip="filter"
      >
        {({ onTick }) => (
          <button
            onClick={() => {
              onTick(row);
            }}
            type="button"
          >
            tick
          </button>
        )}
      </AttributeState>,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onChange).not.toHaveBeenCalled();
  });
});
