import { describe, expect, it } from "vitest";

import {
  ANALYTICAL_QUERY_QUEUE,
  MAX_CONCURRENT_ANALYTICAL_QUERIES,
} from "../../src/modules/postgresql/modules/analytical-ingest/analytical-ingest.constants";

import { allowAnalyticalQueries } from "./database-testing.utilities";

// 🧪 Tests

describe(allowAnalyticalQueries, () => {
  it("leaves room for that many queries at once, until put back", () => {
    const { running } = ANALYTICAL_QUERY_QUEUE;

    const restore = allowAnalyticalQueries(4);

    expect(
      MAX_CONCURRENT_ANALYTICAL_QUERIES - ANALYTICAL_QUERY_QUEUE.running,
    ).toBe(4);

    restore();

    expect(ANALYTICAL_QUERY_QUEUE.running).toBe(running);
  });
});
