import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SkyfieldPresetSelect } from "./skyfield-preset-select";

import type { QueryMenuModel } from "@codebase/presentation";

const onValueChange = vi.fn<QueryMenuModel["onValueChange"]>();
const MENU: QueryMenuModel = {
  items: [
    { label: "Full sky", value: "preset:sky" },
    {
      input: {
        kind: "slider",
        maximum: 1,
        minimum: 0,
        onValueChange: vi.fn<() => void>(),
        step: 1,
        value: 0,
      },
      label: "Zoom",
      value: "zoom",
    },
  ],
  multiple: false,
  onValueChange,
  value: [],
};

describe(SkyfieldPresetSelect, () => {
  it("applies its class name", () => {
    render(
      <SkyfieldPresetSelect
        camera={[{ facets: [], icon: null, menu: MENU, title: "Zoom" }]}
        className="skyfield-preset-select"
      />,
    );

    expect(screen.getByTestId("skyfield-preset-select").className).toBe(
      "skyfield-preset-select",
    );
    // The slider is a dial of its own.
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toStrictEqual(["Presets", "Full sky"]);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "preset:sky" },
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["preset:sky"]);
  });
});
