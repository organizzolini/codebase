import { afterEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { DatasetDocument } from "../../../../../graphql/generated/operations";
import { PAGES_CACHE } from "../calendar-loader/calendar-loader.constants";

import { DEFAULT_CAELUNDAS_API_URL } from "./events-api.constants";
import { findEventPage, queryApi } from "./events-api.utilities";

/**
 * Stands in for `fetch`, answering with a JSON body.
 */
function answer(body: unknown): ReturnType<typeof stubFetch> {
  return stubFetch(Response.json(body));
}

describe("graphql client", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("calls the local default address when the build variable is empty", async () => {
    expect.hasAssertions();

    const stub = answer({ data: { dataset: null } });
    vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

    await queryApi(DatasetDocument, {});

    expect(stub).toHaveBeenCalledWith(
      DEFAULT_CAELUNDAS_API_URL,
      expect.anything(),
    );
  });

  it("calls the address the build variable gives", async () => {
    expect.hasAssertions();

    const stub = answer({ data: { dataset: null } });
    vi.stubEnv("VITE_CAELUNDAS_API_URL", "https://api.example.test/graphql");

    await queryApi(DatasetDocument, {});

    expect(stub).toHaveBeenCalledWith(
      "https://api.example.test/graphql",
      expect.anything(),
    );
  });

  it("posts the printed document to the API and returns its data", async () => {
    expect.hasAssertions();

    const data = {
      dataset: { count: 1, end: "b", start: "a", timezone: "UTC" },
    };
    const stub = answer({ data });
    vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

    await expect(queryApi(DatasetDocument, {})).resolves.toStrictEqual(data);
    expect(stub).toHaveBeenCalledWith(
      DEFAULT_CAELUNDAS_API_URL,
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("throws the first error the API reports", async () => {
    expect.hasAssertions();

    answer({ errors: [{ message: "no window" }] });

    await expect(queryApi(DatasetDocument, {})).rejects.toThrow("no window");
  });

  describe("the page cache", () => {
    it("keeps a later read of a query when an earlier one of it fails", async () => {
      expect.hasAssertions();

      answer({ errors: [{ message: "no page" }] });

      const query = {
        page: { number: 1, size: 10 },
        period: { end: new Date(1000), start: new Date(0) },
      };
      const failing = findEventPage(query);
      const [key] = [...PAGES_CACHE.keys()];
      const later = Promise.resolve({
        eventPage: {
          events: [],
          groups: [],
          page: { count: 1, number: 1, size: 10 },
          total: 0,
        },
      });

      PAGES_CACHE.set(key ?? "", later);

      await expect(failing).rejects.toThrow("no page");
      expect(PAGES_CACHE.get(key ?? "")).toBe(later);

      PAGES_CACHE.clear();
    });
  });
});
