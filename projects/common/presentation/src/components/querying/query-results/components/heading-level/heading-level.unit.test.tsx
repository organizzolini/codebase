import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  serveReads,
  toSettings,
  withClient,
} from "../../query-results.fixtures";

import { HeadingLevel } from "./heading-level";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { ReactNode } from "react";

const GROUPED: QueryState = {
  display: [],
  grouping: { levels: ["color"] },
  layout: "list",
  selecting: { attributes: [], metrics: ["mean-weight"] },
};

describe(HeadingLevel, () => {
  it("applies its class name", async () => {
    render(
      <HeadingLevel
        className="heading-level"
        path={[]}
        settings={toSettings(serveReads(), { depth: 1, value: GROUPED })}
      />,
      { wrapper: withClient() },
    );

    await screen.findAllByTestId("heading-item");

    expect(screen.getByTestId("heading-list").className).toBe("heading-level");
  });

  it("lists the headings of its level, closed, with their metrics", async () => {
    const reads = serveReads();

    render(
      <HeadingLevel
        path={[]}
        settings={toSettings(reads, { depth: 1, value: GROUPED })}
      />,
      { wrapper: withClient() },
    );

    expect(screen.getByLabelText("Loading")).toBeDefined();
    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
    expect(screen.getAllByText("Mean weight: 2.3333")).toHaveLength(2);
    expect(reads.rowRequests).toHaveLength(0);
  });

  it("keeps its headings until the next page of them arrives", async () => {
    const reads = serveReads();
    const settings = toSettings(reads, { depth: 1 });
    const level = (size: number): ReactNode => (
      <HeadingLevel
        path={[]}
        settings={{
          ...settings,
          value: { ...GROUPED, pagination: { page: 1, size } },
        }}
      />
    );
    const { rerender } = render(level(50), {
      wrapper: withClient(),
    });
    await screen.findAllByTestId("heading-item");
    const release = reads.hold();

    rerender(level(25));

    const cards = screen.getAllByTestId("heading-item");
    const card = cards[0]?.firstElementChild;

    expect(cards).toHaveLength(2);
    expect(card?.getAttribute("aria-busy")).toBe("true");
    expect(card?.className).toContain("opacity-50");

    release();

    await waitFor(() => {
      expect(card?.getAttribute("aria-busy")).toBeNull();
    });
  });
});
