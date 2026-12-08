import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { QueryStripFacet } from "./query-strip-facet";

const toOpenChange = (): ((open: boolean) => void) =>
  vi.fn<(open: boolean) => void>();

describe(QueryStripFacet, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("draws a segment's panel when it has no tree", async () => {
    render(
      <QueryStripFacet
        facet={{
          key: "rule",
          label: "Hour",
          segments: [{ key: "value", label: "22", panel: <p>Hours panel</p> }],
        }}
        onOpenChange={toOpenChange}
        openKey="rule/value"
        toMenu={(source) => source}
      />,
    );

    await expect(screen.findByText("Hours panel")).resolves.toBeDefined();
  });
});
