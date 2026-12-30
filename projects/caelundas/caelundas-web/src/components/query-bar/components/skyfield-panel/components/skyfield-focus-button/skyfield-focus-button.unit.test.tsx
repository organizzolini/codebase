import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SkyfieldFocusButton } from "./skyfield-focus-button";

import type {
  QueryFacetSegmentModel,
  QueryStripModel,
} from "@codebase/presentation";

const onPress = vi.fn<() => void>();

/** A focus on Mars, with what may clear it. */
function focusOn(...segments: QueryFacetSegmentModel[]): QueryStripModel {
  return {
    facets: [{ key: "target", label: "Mars", segments, title: "Mars" }],
    icon: null,
    title: "Focus",
  };
}

describe(SkyfieldFocusButton, () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("applies its class name", () => {
    render(
      <SkyfieldFocusButton
        className="skyfield-focus-button"
        focus={focusOn()}
        isChoosing={false}
        onPress={onPress}
      />,
    );

    expect(screen.getByTestId("skyfield-focus-button").className).toBe(
      "skyfield-focus-button",
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("opens its choices, and clears apart from them", () => {
    const onClear = vi.fn<() => void>();
    render(
      <SkyfieldFocusButton
        focus={focusOn({ key: "clear", label: "Clear", onPress: onClear })}
        isChoosing={false}
        onPress={onPress}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Focus: Mars" }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClear).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
