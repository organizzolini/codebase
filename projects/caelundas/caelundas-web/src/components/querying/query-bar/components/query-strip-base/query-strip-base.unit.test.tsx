import { fireEvent, render, screen } from "@testing-library/react";
import { use } from "react";
import { describe, expect, it, vi } from "vitest";

import { QueryStripBase } from "./query-strip-base";
import {
  STRIP_CLASS_NAME,
  StripFoldContext,
} from "./query-strip-base.constants";

import type { StripFold } from "./query-strip-base.types";
import type { ReactNode } from "react";

/**
 * A chip whose Fold does what the strip's does.
 */
function Chip(): ReactNode {
  const onFold = use(StripFoldContext);

  return (
    <button
      onClick={onFold}
      type="button"
    >
      Chip
    </button>
  );
}

function createFold(isFolded: boolean): StripFold {
  return {
    isFolded,
    onFold: vi.fn<() => void>(),
    onUnfold: vi.fn<() => void>(),
  };
}

describe(QueryStripBase, () => {
  it("draws its chips, which fold the strip, while unfolded", () => {
    const fold = createFold(false);

    render(
      <QueryStripBase
        fold={fold}
        names={["Chip"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      >
        <Chip />
      </QueryStripBase>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Chip" }));

    expect(screen.queryByTestId("strip-fold-button")).toBeNull();
    expect(fold.onFold).toHaveBeenCalledTimes(1);
  });

  it("draws the count in their place once folded, which unfolds the strip", () => {
    const fold = createFold(true);

    render(
      <QueryStripBase
        fold={fold}
        names={["Chip", "Other"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      >
        <Chip />
      </QueryStripBase>,
    );

    expect(screen.queryByRole("button", { name: "Chip" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /2 Facets/u }));

    expect(fold.onUnfold).toHaveBeenCalledTimes(1);
  });

  it("squares every joint, so no corner rounds at a line break", () => {
    expect(STRIP_CLASS_NAME).not.toContain("data-line-end");
    expect(STRIP_CLASS_NAME).toContain(
      "[&_[data-slot=filter-chip][data-line-start]>:first-child]:border-l!",
    );
    expect(STRIP_CLASS_NAME).toContain(
      "[&_[data-slot=filter-chip]:not(:last-child)>[data-slot]:not(:has(~[data-slot]))]:rounded-r-none!",
    );
  });

  it("joins its chips to its button, which is marked as the strip's", () => {
    const { container } = render(
      <QueryStripBase
        fold={createFold(false)}
        names={["Chip"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      >
        <Chip />
      </QueryStripBase>,
    );

    expect(container.querySelector("[data-attached]")).not.toBeNull();
    expect(container.querySelector("[data-strip-trigger]")).not.toBeNull();
    expect(screen.getByRole("group", { name: "Select" })).toBeInstanceOf(
      HTMLElement,
    );
  });

  it("squares the count's right edge only while chips stay beside it", () => {
    const { rerender } = render(
      <QueryStripBase
        fold={createFold(true)}
        hasChips={false}
        names={["Chip"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      />,
    );

    expect(screen.getByTestId("strip-fold-button").className).not.toContain(
      "rounded-r-none",
    );

    rerender(
      <QueryStripBase
        fold={createFold(true)}
        names={["Chip"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
        hasChips
      />,
    );

    expect(screen.getByTestId("strip-fold-button").className).toContain(
      "rounded-r-none",
    );
  });

  it("draws its chips when there is nothing to fold or no fold", () => {
    const { rerender } = render(
      <QueryStripBase
        fold={createFold(true)}
        names={[]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      >
        <Chip />
      </QueryStripBase>,
    );

    expect(screen.getByRole("button", { name: "Chip" })).toBeDefined();

    rerender(
      <QueryStripBase
        fold={undefined}
        names={["Chip"]}
        testId="strip"
        title="Select"
        trigger={<button type="button">Select</button>}
      >
        <Chip />
      </QueryStripBase>,
    );

    expect(screen.getByRole("button", { name: "Chip" })).toBeDefined();
  });
});
