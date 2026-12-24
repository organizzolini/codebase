import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../testing/api/query-client";
import { dateRule, filterRule } from "../../../testing/event-filters";
import { TagsDocument } from "../../graphql/generated/operations";

import { DEFAULT_CAELUNDAS_API_URL } from "./events-api.constants";
import {
  describeDataset,
  findEventPage,
  findFacets,
  getSelectedColumnIds,
  queryApi,
  toEventFilterInput,
  toEventSelectInput,
} from "./events-api.utilities";

/**
 * Stands in for `fetch`, answering with a JSON body.
 */
function answer(body: unknown): ReturnType<typeof stubFetch> {
  return stubFetch(Response.json(body));
}

/**
 * Stands in for `fetch`, answering each call with a new response.
 */
function stubAnswers(
  ...answers: (() => Response)[]
): ReturnType<typeof vi.fn<typeof fetch>> {
  const stub = vi.fn<typeof fetch>();

  for (const next of answers) {
    stub.mockImplementationOnce(async () => {
      await Promise.resolve();

      return next();
    });
  }

  vi.stubGlobal("fetch", stub);

  return stub;
}

/**
 * Stands in for `fetch` with one that answers only by being aborted.
 */
function stubHanging(): AbortSignal[] {
  const signals: AbortSignal[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (_, init) => {
      const signal = init?.signal;

      return new Promise<Response>((_resolve, reject) => {
        if (signal) {
          signals.push(signal);
          signal.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }
      });
    }),
  );

  return signals;
}

const client = createTestQueryClient();

describe("events api", () => {
  beforeEach(() => {
    client.clear();
  });

  describe("graphql client", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("calls the local default address when the build variable is empty", async () => {
      expect.hasAssertions();

      const stub = answer({ data: { tags: [] } });
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await queryApi(TagsDocument, {});

      expect(stub).toHaveBeenCalledWith(
        DEFAULT_CAELUNDAS_API_URL,
        expect.anything(),
      );
    });

    it("calls the address the build variable gives", async () => {
      expect.hasAssertions();

      const stub = answer({ data: { tags: [] } });
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "https://api.example.test/graphql");

      await queryApi(TagsDocument, {});

      expect(stub).toHaveBeenCalledWith(
        "https://api.example.test/graphql",
        expect.anything(),
      );
    });

    it("posts the printed document to the API and returns its data", async () => {
      expect.hasAssertions();

      const data = { tags: [] };
      const stub = answer({ data });
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await expect(queryApi(TagsDocument, {})).resolves.toStrictEqual(data);
      expect(stub).toHaveBeenCalledWith(
        DEFAULT_CAELUNDAS_API_URL,
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("throws the first error the API reports", async () => {
      expect.hasAssertions();

      answer({ errors: [{ message: "no window" }] });

      await expect(queryApi(TagsDocument, {})).rejects.toThrow("no window");
    });

    it.each([502, 503, 504])(
      "says the service is unavailable when the gateway answers %i with a page",
      async (status) => {
        expect.hasAssertions();

        stubFetch(new Response("<!DOCTYPE html>", { status }));

        await expect(queryApi(TagsDocument, {})).rejects.toThrow(
          `The calendar service is unavailable (${status}). It may be restarting — try again in a moment.`,
        );
      },
    );

    it.each([
      ["a page", 200, "<!DOCTYPE html>"],
      ["JSON that is no GraphQL answer", 200, "[]"],
      ["JSON with neither data nor errors", 200, "{}"],
      ["a page", 404, "<!DOCTYPE html>"],
      ["JSON with no GraphQL error", 404, '{"message":"Not Found"}'],
      ["data with a failed status", 500, '{"data":{"tags":[]}}'],
    ])(
      "names the status when the answer is %s (%i)",
      async (_answer, status, body) => {
        expect.hasAssertions();

        stubFetch(new Response(body, { status }));

        await expect(queryApi(TagsDocument, {})).rejects.toThrow(
          `The calendar service did not answer as expected (${status}).`,
        );
      },
    );

    it("throws the error the API reports with a failed status", async () => {
      expect.hasAssertions();

      stubFetch(
        Response.json({ errors: [{ message: "bad tag" }] }, { status: 400 }),
      );

      await expect(queryApi(TagsDocument, {})).rejects.toThrow("bad tag");
    });

    describe("reads through the client", () => {
      it("throws when calendarEvents returns no eventPage for a page read", async () => {
        expect.hasAssertions();

        answer({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [],
            },
          },
        });

        await expect(
          findEventPage(client, {
            days: ["2026-01-01", "2026-01-31"],
            page: { limit: 10, page: 1 },
          }),
        ).rejects.toThrow("Missing eventPage in calendarEvents response.");
      });

      it("returns null from describeDataset when metrics are null or empty", async () => {
        expect.hasAssertions();

        answer({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [
                { metric: "events", previous: null, value: null },
                { metric: "first-start", previous: null, value: null },
                { metric: "last-start", previous: null, value: null },
                { metric: "other", previous: null, value: 1 },
              ],
            },
          },
        });

        await expect(describeDataset(client)).resolves.toBeNull();

        client.clear();

        answer({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [
                { metric: "events", previous: null, value: 1 },
                { metric: "first-start", previous: null, value: null },
                { metric: "last-start", previous: null, value: 10 },
              ],
            },
          },
        });

        await expect(describeDataset(client)).resolves.toBeNull();

        client.clear();

        answer({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [
                { metric: "events", previous: null, value: 1 },
                { metric: "first-start", previous: null, value: 10 },
                { metric: "last-start", previous: null, value: null },
              ],
            },
          },
        });

        await expect(describeDataset(client)).resolves.toBeNull();

        client.clear();
      });
    });
  });

  describe(toEventFilterInput, () => {
    it("writes the rules as one and group, with their values as given", () => {
      expect(
        toEventFilterInput([
          filterRule("body", "IS_NONE_OF", ["body_luminary_moon"]),
          filterRule("hour", "NOT_BETWEEN", [22, 23]),
          filterRule("duration-minutes", "GT", [1.5]),
          filterRule("text", "NOT_CONTAINS", ["ingress"]),
        ]),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_NONE_OF",
            path: ["body"],
            values: ["body_luminary_moon"],
          },
          {
            filterOperator: "NOT_BETWEEN",
            path: ["hour"],
            values: ["22", "23"],
          },
          {
            filterOperator: "GT",
            path: ["duration-minutes"],
            values: ["1.5"],
          },
          {
            filterOperator: "NOT_CONTAINS",
            path: ["text"],
            values: ["ingress"],
          },
        ],
      });
    });

    it("leaves out the date rule and the unfinished rules", () => {
      expect(
        toEventFilterInput([
          dateRule("2026-03-04"),
          filterRule("body", "IS_ANY_OF", []),
          filterRule("hour", "EQ", [0]),
        ]),
      ).toStrictEqual({
        combinator: "AND",
        rules: [{ filterOperator: "EQ", path: ["hour"], values: ["0"] }],
      });
    });

    it("writes nothing for no rules to send", () => {
      expect(toEventFilterInput(undefined)).toBeNull();
      expect(toEventFilterInput([])).toBeNull();
      expect(toEventFilterInput([dateRule("2026-03-04")])).toBeNull();
    });
  });

  describe("column scope utilities", () => {
    describe(getSelectedColumnIds, () => {
      it("is the columns the link names, else the defaults", () => {
        expect(getSelectedColumnIds(["end"])).toStrictEqual(["end"]);
        expect(getSelectedColumnIds(undefined)).toStrictEqual([
          "name",
          "start",
          "end",
        ]);
        expect(getSelectedColumnIds([])).toStrictEqual([
          "name",
          "start",
          "end",
        ]);
      });
    });

    describe(toEventSelectInput, () => {
      it("splits the columns shown into event columns and tags", () => {
        expect(
          toEventSelectInput(["name", "body", "venus", "duration"], false),
        ).toStrictEqual({
          columns: ["name", "duration"],
          tags: ["body", "venus"],
        });
      });

      it("selects the default columns and no tag when the link names none", () => {
        expect(toEventSelectInput(undefined, false)).toStrictEqual({
          columns: ["name", "start", "end"],
          tags: [],
        });
      });

      it("leaves the tags whole when colors are on, which read them", () => {
        expect(toEventSelectInput(["name", "body"], true)).toStrictEqual({
          columns: ["name"],
        });
      });

      it("still selects a name no column or tag has, which the API refuses, when colors are on", () => {
        expect(
          toEventSelectInput(["name", "shade"], true, ["shade"]),
        ).toStrictEqual({ columns: ["name"], tags: ["shade"] });
      });
    });
  });

  describe("retries", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const down = (): Response => new Response("down", { status: 503 });
    const lost = (): Response => {
      throw new TypeError("Failed to fetch");
    };
    const tags = (): Response => Response.json({ data: { tags: [] } });

    it.each([
      ["a server error", down],
      ["a network failure", lost],
    ])("reads again twice after %s", async (_, failure) => {
      const stub = stubAnswers(failure, failure, tags);

      await expect(findFacets(client)).resolves.toStrictEqual([]);
      expect(stub).toHaveBeenCalledTimes(3);
    });

    it("gives up after the third server error", async () => {
      const stub = stubAnswers(down, down, down, tags);

      await expect(findFacets(client)).rejects.toThrow(
        "The calendar service is unavailable (503).",
      );
      expect(stub).toHaveBeenCalledTimes(3);
    });

    it("never reads again after an error the API reports", async () => {
      const stub = stubAnswers(
        () => Response.json({ errors: [{ message: "no window" }] }),
        tags,
      );

      await expect(findFacets(client)).rejects.toThrow("no window");
      expect(stub).toHaveBeenCalledTimes(1);
    });
  });

  describe("aborting", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("aborts the fetch of a read nothing else waits on", async () => {
      const signals = stubHanging();
      const controller = new AbortController();
      const read = findFacets(client, undefined, controller.signal);

      controller.abort(new Error("superseded"));

      await expect(read).rejects.toThrow("superseded");
      expect(signals.map((signal) => signal.aborted)).toStrictEqual([true]);
    });

    it("keeps the fetch another read waits on", async () => {
      const signals = stubHanging();
      const controller = new AbortController();
      const read = findFacets(client, undefined, controller.signal);

      void findFacets(client).catch(() => {});
      controller.abort(new Error("superseded"));

      expect(signals.map((signal) => signal.aborted)).toStrictEqual([false]);

      await client.cancelQueries();

      expect(signals).toHaveLength(1);
      await expect(read).rejects.toThrow("superseded");
    });

    it("sends nothing once already aborted", async () => {
      const signals = stubHanging();

      await expect(
        findFacets(client, undefined, AbortSignal.abort()),
      ).rejects.toThrow("aborted");
      expect(signals).toStrictEqual([]);
    });
  });
});
