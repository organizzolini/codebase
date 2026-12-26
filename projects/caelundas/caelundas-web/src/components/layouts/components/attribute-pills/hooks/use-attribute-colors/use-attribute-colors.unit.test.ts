import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAttributeColors } from "./use-attribute-colors";

import type { EventAttributeFieldsFragment } from "../../../../../../graphql/generated/operations";

const attribute = (path: string): EventAttributeFieldsFragment => ({
  depth: 0,
  id: path,
  name: path,
  names: [path],
  path,
});

function colorOf(path: string): string {
  return renderHook(() =>
    useAttributeColors(),
  ).result.current.getAttributeColor(attribute(path));
}

describe(useAttributeColors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeColors());

    expect(result.current).toStrictEqual({
      getAttributeColor: expect.any(Function),
    });
  });

  it("gives every value of a field that field's color", () => {
    expect(colorOf("body_mars")).toBe(colorOf("body"));
  });

  it("gives different fields different colors", () => {
    expect(colorOf("body_mars")).not.toBe(colorOf("sign_leo"));
  });

  it("gives a field it does not know a color of its own", () => {
    expect(colorOf("mystery_thing")).toMatch(/^#[0-9a-f]{6}$/);
  });
});
