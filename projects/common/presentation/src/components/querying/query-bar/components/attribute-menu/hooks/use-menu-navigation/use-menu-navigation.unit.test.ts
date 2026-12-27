import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useMenuNavigation } from "./use-menu-navigation";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

describe(useMenuNavigation, () => {
  it("opens as far as its strip does, and a shown row leaves the search", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    const { result } = renderHook(() =>
      useMenuNavigation({ index, onOpen, opensOn: "red", strip: "filter" }),
    );
    const sorted = renderHook(() =>
      useMenuNavigation({
        index,
        onOpen: undefined,
        opensOn: "color",
        strip: "sort",
      }),
    );

    expect(result.current.open).toStrictEqual(["look", "color"]);
    expect(sorted.result.current.open).toStrictEqual(["look"]);

    act(() => {
      result.current.setSearch("orig");
    });
    act(() => {
      result.current.show(
        {
          attribute: {
            ...BARE_ATTRIBUTE,
            name: "place",
            slug: "place",
          },
          beneath: undefined,
          blocked: undefined,
          box: undefined,
          isDisabled: false,
          isExpanded: false,
          path: ["origin", "place"],
          place: undefined,
          trail: undefined,
        },
        false,
      );
    });

    expect(result.current.search).toBe("");
    expect(result.current.open).toStrictEqual(["origin", "place"]);
    expect(onOpen.mock.calls).toStrictEqual([["color"], ["place"]]);
  });
});
