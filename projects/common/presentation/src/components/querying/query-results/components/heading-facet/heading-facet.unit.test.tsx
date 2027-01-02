import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  serveReads,
  toSettings,
  withClient,
} from "../../query-results.fixtures";

import { HeadingFacet } from "./heading-facet";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { ReactNode } from "react";

const GROUPED: QueryState = {
  display: [],
  grouping: { facets: ["color"] },
  layout: "list",
  selecting: { attributes: [], metrics: ["mean-weight"] },
};

describe(HeadingFacet, () => {
  it("applies its class name", async () => {
    render(
      <HeadingFacet
        className="heading-facet"
        path={[]}
        settings={toSettings(serveReads(), { depth: 1, value: GROUPED })}
      />,
      { wrapper: withClient() },
    );

    await screen.findAllByTestId("heading-item");

    expect(screen.getByTestId("heading-list").className).toBe("heading-facet");
  });

  it("lists the headings of its facet, closed, with their metrics", async () => {
    const reads = serveReads();

    render(
      <HeadingFacet
        path={[]}
        settings={toSettings(reads, { depth: 1, value: GROUPED })}
      />,
      { wrapper: withClient() },
    );

    expect(screen.getByTestId("facet-skeleton")).toBeDefined();
    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
    expect(screen.getAllByText("Mean weight: 2.3333")).toHaveLength(2);
    expect(reads.rowRequests).toHaveLength(0);
  });

  it("draws skeletons in place of its headings while another page is read", async () => {
    const reads = serveReads();
    const settings = toSettings(reads, { depth: 1 });
    const facet = (size: number): ReactNode => (
      <HeadingFacet
        path={[]}
        settings={{
          ...settings,
          value: { ...GROUPED, pagination: { page: 1, size } },
        }}
      />
    );
    const { rerender } = render(facet(50), {
      wrapper: withClient(),
    });
    await screen.findAllByTestId("heading-item");
    const release = reads.hold();

    rerender(facet(25));

    expect(screen.queryAllByTestId("heading-item")).toHaveLength(0);
    expect(screen.getByTestId("facet-skeleton")).toBeDefined();

    release();

    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
  });
});
