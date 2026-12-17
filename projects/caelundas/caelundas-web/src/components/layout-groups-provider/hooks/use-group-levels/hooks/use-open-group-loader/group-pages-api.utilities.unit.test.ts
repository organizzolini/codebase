import { afterEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { findGroupPages } from "./group-pages-api.utilities";

const PAGE_INFO = { count: 1, limit: 100, page: 1 };
const BARE = { columnCounts: null, dayCounts: null, eventPage: null };

describe(findGroupPages, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lists every page the answer holds, the levels a depth opened after the ones asked for", async () => {
    expect.hasAssertions();

    const leaf = {
      ...BARE,
      childPage: null,
      count: 1,
      eventPage: { nodes: [], pageInfo: PAGE_INFO, totalCount: 0 },
      hasChildren: false,
      id: "/0:a/1:x",
      key: "x",
      label: "X",
      level: 1,
      values: [{ metric: "count", previous: null, value: 1 }],
    };
    const stub = stubFetch(
      Response.json({
        data: {
          eventGroupPages: [
            {
              nodes: [
                {
                  ...BARE,
                  childPage: {
                    nodes: [leaf],
                    pageInfo: PAGE_INFO,
                    parent: "/0:a",
                    totalCount: 1,
                  },
                  count: 1,
                  hasChildren: true,
                  id: "/0:a",
                  key: "a",
                  label: "A",
                  level: 0,
                },
              ],
              pageInfo: PAGE_INFO,
              parent: null,
              totalCount: 1,
            },
          ],
        },
      }),
    );

    vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

    const pages = await findGroupPages(
      { days: ["2026-03-01", "2026-03-31"] },
      { depth: 2, page: { limit: 100, page: 1 }, parents: [] },
    );
    const [, init] = stub.mock.calls[0] ?? [];

    expect(pages.map((read) => read.parent)).toStrictEqual(["", "/0:a"]);
    expect(pages[0]?.nodes[0]).toMatchObject({ events: null, id: "/0:a" });
    expect(pages[1]?.nodes[0]).toMatchObject({
      events: { page: { total: 0 } },
      values: [{ metric: "count", previous: null, value: 1 }],
    });
    expect(pages[1]?.nodes[0]).not.toHaveProperty("columnCounts");
    expect(JSON.stringify(init)).toContain(String.raw`\"depth\":2`);
  });
});
