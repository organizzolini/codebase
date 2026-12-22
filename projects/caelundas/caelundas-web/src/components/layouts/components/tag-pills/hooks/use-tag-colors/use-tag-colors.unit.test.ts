import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagColors } from "./use-tag-colors";

import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";

const tag = (path: string): EventTagFieldsFragment => ({
  depth: 0,
  id: path,
  name: path,
  names: [path],
  path,
});

function colorOf(path: string): string {
  return renderHook(() => useTagColors()).result.current.getTagColor(tag(path));
}

describe(useTagColors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagColors());

    expect(result.current).toStrictEqual({
      getTagColor: expect.any(Function),
    });
  });

  it("gives every tag beneath a root that root's color", () => {
    expect(colorOf("aspect_simple_major")).toBe(colorOf("aspect"));
  });

  it("gives different roots different colors", () => {
    expect(colorOf("body_mars")).not.toBe(colorOf("sign_leo"));
  });

  it("gives a root it does not know a color of its own", () => {
    expect(colorOf("mystery_thing")).toMatch(/^#[0-9a-f]{6}$/);
  });
});
