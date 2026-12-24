import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_FILTER_OPERATOR_LABELS } from "@codebase/presentation";
import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../testing/api/query-client";
import {
  fieldRule,
  filterGroup,
  tagRule,
} from "../../../testing/event-filters";
import { TagsDocument } from "../../graphql/generated/operations";
import { FILTER_OPERATORS } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import { DEFAULT_CAELUNDAS_API_URL } from "./events-api.constants";
import {
  describeDataset,
  findEventPage,
  findFacets,
  getSelectedColumnIds,
  queryApi,
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
} from "./events-api.utilities";

import type { FilterOperator } from "../../graphql/generated/operations";

// A record over the generated type: the API's enum gaining or losing a member
// fails to compile here until the list is brought up to date.
const API_OPERATORS: Readonly<Record<FilterOperator, true>> = {
  BETWEEN: true,
  CONTAINS: true,
  EQ: true,
  GT: true,
  GTE: true,
  IS_ANY_OF: true,
  IS_NONE_OF: true,
  LT: true,
  LTE: true,
  NEQ: true,
  NOT_BETWEEN: true,
  NOT_CONTAINS: true,
};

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
    it("names the operators the API's enum offers, once each", () => {
      expect(Object.values(FILTER_OPERATORS).toSorted()).toStrictEqual(
        Object.keys(API_OPERATORS).toSorted(),
      );
    });

    it("names each operator as the vendored ReUI filters catalog does", () => {
      for (const [name, operator] of Object.entries(FILTER_OPERATORS)) {
        expect(DEFAULT_FILTER_OPERATOR_LABELS).toHaveProperty(name);
        expect(operator).toBe(name.toUpperCase());
      }
    });

    it("reconciles unknown tag roots when knownTags is provided", () => {
      const knownTags = new Set(["sign", "sign_transit_full"]);

      expect(
        toEventFilterInput(
          filterGroup(
            "and",
            tagRule("sign", "is_any_of", ["sign_transit_full"]),
            tagRule("temporality", "is_none_of", [
              "temporality_perfective_boundary",
            ]),
            fieldRule("tag:temporality", "gt", 1),
            fieldRule("tag:temporality", "neq", 1),
            fieldRule("hour", "between", [22, 23]),
          ),
          knownTags,
        ),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:sign"],
            values: ["sign_transit_full"],
          },
          {
            filterOperator: "IS_NONE_OF",
            path: [],
            values: ["temporality_perfective_boundary"],
          },
          {
            filterOperator: "IS_ANY_OF",
            path: [],
            values: ["temporality"],
          },
          {
            filterOperator: "IS_NONE_OF",
            path: [],
            values: ["temporality"],
          },
          { filterOperator: "BETWEEN", path: ["hour"], values: ["22", "23"] },
        ],
      });
      expect(
        toEventFilterInput(
          filterGroup("and", {
            ...fieldRule("tag:temporality", "not_between", [1, 3]),
            negated: true,
          }),
          knownTags,
        ),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_NONE_OF",
            negated: true,
            path: [],
            values: ["temporality"],
          },
        ],
      });
    });

    it("writes nothing for an empty tree or none", () => {
      expect(toEventFilterInput(filterGroup("and"))).toBeNull();
      expect(toEventFilterInput(undefined)).toBeNull();
    });

    it("writes one is-any-of rule over two branches of a root", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "and",
            tagRule("body", "is_any_of", ["body_planet", "body_asteroid"]),
          ),
        ),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:body"],
            values: ["body_planet", "body_asteroid"],
          },
        ],
      });
    });

    it("writes a group's rules with the combinator in capitals and values as text", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            tagRule("body", "is_any_of", ["body_planet_mars"]),
            fieldRule("hour", "between", [22, 23]),
            fieldRule("duration-minutes", "gt", 90),
            fieldRule("text", "contains", "ingress"),
          ),
        ),
      ).toStrictEqual({
        combinator: "OR",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:body"],
            values: ["body_planet_mars"],
          },
          { filterOperator: "BETWEEN", path: ["hour"], values: ["22", "23"] },
          { filterOperator: "GT", path: ["duration-minutes"], values: ["90"] },
          { filterOperator: "CONTAINS", path: ["text"], values: ["ingress"] },
        ],
      });
    });

    it("splits nested groups from rules and keeps a negation", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "and",
            filterGroup(
              "or",
              tagRule("body", "is_any_of", ["body_luminary_sun"]),
            ),
            {
              ...tagRule("aspect", "is_any_of", ["aspect_simple"]),
              negated: true,
            },
          ),
        ),
      ).toStrictEqual({
        combinator: "AND",
        groups: [
          {
            combinator: "OR",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: ["tag:body"],
                values: ["body_luminary_sun"],
              },
            ],
          },
        ],
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            negated: true,
            path: ["tag:aspect"],
            values: ["aspect_simple"],
          },
        ],
      });
    });

    it("leaves out the rules that are not finished, and the groups they empty", () => {
      const unfinished = filterGroup(
        "and",
        fieldRule("tag:body", "", ["body_planet_mars"]),
        fieldRule("tag:body", "bogus", ["body_planet_mars"]),
        fieldRule("tag:body", "constructor", ["body_planet_mars"]),
        fieldRule("tag:body", "__proto__", ["body_planet_mars"]),
        fieldRule("tag:body", "is_any_of", []),
        fieldRule("tag:body", "is_any_of", undefined),
        fieldRule("tag:body", "is_any_of", [null]),
        fieldRule("hour", "between", [22, null]),
        fieldRule("text", "contains", ""),
        filterGroup("or"),
      );

      expect(toEventFilterInput(unfinished)).toBeNull();
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            fieldRule("tag:body", "is_any_of", []),
            tagRule("body", "is_any_of", ["body_planet_saturn"]),
          ),
        ),
      ).toStrictEqual({
        combinator: "OR",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:body"],
            values: ["body_planet_saturn"],
          },
        ],
      });
    });

    it("writes a lone rule as a group of one", () => {
      expect(
        toEventFilterInput(
          tagRule("body", "is_none_of", ["body_luminary_moon"]),
        ),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_NONE_OF",
            path: ["tag:body"],
            values: ["body_luminary_moon"],
          },
        ],
      });
    });

    it("writes a group that holds only nested groups with no rules of its own", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            filterGroup(
              "and",
              tagRule("body", "is_any_of", ["body_luminary_sun"]),
            ),
          ),
        ),
      ).toStrictEqual({
        combinator: "OR",
        groups: [
          {
            combinator: "AND",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: ["tag:body"],
                values: ["body_luminary_sun"],
              },
            ],
          },
        ],
      });
    });
  });

  describe(toEventGroupingInput, () => {
    it("writes nothing for no grouping", () => {
      expect(toEventGroupingInput([])).toBeNull();
    });

    it("writes the levels in order, a tag root's depth or its picked tags", () => {
      expect(
        toEventGroupingInput([
          { depth: 1, field: "tag:tag-aspect" },
          { field: "tag:tag-body", tags: ["tag-mars", "tag-venus"] },
          { field: "month" },
        ]),
      ).toStrictEqual({
        levels: [
          { depth: 1, field: "tag:tag-aspect" },
          { field: "tag:tag-body", tags: ["tag-mars", "tag-venus"] },
          { field: "month" },
        ],
      });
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
          toEventSelectInput(["name", "tag:body", "venus", "duration"], false),
        ).toStrictEqual({
          columns: ["name", "duration"],
          tags: ["tag:body", "venus"],
        });
      });

      it("selects the default columns and no tag when the link names none", () => {
        expect(toEventSelectInput(undefined, false)).toStrictEqual({
          columns: ["name", "start", "end"],
          tags: [],
        });
      });

      it("leaves the tags whole when colors are on, which read them", () => {
        expect(toEventSelectInput(["name", "tag:body"], true)).toStrictEqual({
          columns: ["name"],
        });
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
