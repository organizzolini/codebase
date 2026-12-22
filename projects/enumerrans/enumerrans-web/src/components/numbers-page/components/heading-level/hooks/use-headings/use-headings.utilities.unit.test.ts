import { describe, expect, it, vi } from "vitest";

import { toHeadingEntries } from "./use-headings.utilities";

describe(toHeadingEntries, () => {
  const heading = {
    count: 1,
    filter: "size/large",
    metrics: [],
    name: "Large",
    note: null,
  };
  const value = {
    display: [],
    layout: "list",
    open: { "parity/odd": 1, "parity/odd>size/large": 2 },
  };

  it("names each heading's path, and whether it is open", () => {
    const [entry] = toHeadingEntries([heading], {
      onChange: vi.fn<() => void>(),
      path: ["parity/odd"],
      value,
    });

    expect(entry).toMatchObject({
      isOpen: true,
      path: ["parity/odd", "size/large"],
    });
  });

  it("closes a heading without adding to history or scrolling", () => {
    const onChange = vi.fn<() => void>();
    const [entry] = toHeadingEntries([heading], {
      onChange,
      path: ["parity/odd"],
      value,
    });

    entry?.onOpenChange(false);

    expect(onChange).toHaveBeenCalledWith(
      { display: [], layout: "list", open: { "parity/odd": 1 } },
      { replace: true, resetScroll: false },
    );
  });

  it("holds nothing before a level is read", () => {
    expect(
      toHeadingEntries(undefined, {
        onChange: vi.fn<() => void>(),
        path: [],
        value,
      }),
    ).toStrictEqual([]);
  });
});
