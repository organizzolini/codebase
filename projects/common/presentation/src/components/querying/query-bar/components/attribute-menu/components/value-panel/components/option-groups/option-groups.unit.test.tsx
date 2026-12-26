import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OptionGroups } from "./option-groups";

import type { QueryState } from "../../../../../../query-bar.types";

describe(OptionGroups, () => {
  it("lists a group's options and writes a tick", () => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      <OptionGroups
        className="option-groups"
        groups={[
          {
            field: "shade",
            name: "Shade",
            options: [{ name: "Dark", slug: "dark" }],
          },
        ]}
        onChange={onChange}
        query={{ display: [], layout: "table" }}
      />,
    );

    fireEvent.keyDown(screen.getByRole("treeitem", { name: "Dark" }), {
      key: " ",
    });

    expect(screen.getByTestId("option-groups").className).toBe("option-groups");
    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "shade", operator: "IS", values: ["dark"] },
    ]);
  });
});
