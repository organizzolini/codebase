import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_FILTER_OPERATOR_LABELS } from "@codebase/presentation";
import { stubFetch } from "@codebase/testing";

import {
  fieldRule,
  filterGroup,
  tagRule,
} from "../../../../../../testing/event-filters";
import { DatasetDocument } from "../../../../../graphql/generated/operations";
import { FILTER_OPERATORS } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.constants";
import { PAGES_CACHE } from "../calendar-loader/calendar-loader.constants";

import { DEFAULT_CAELUNDAS_API_URL } from "./events-api.constants";
import {
  findEventPage,
  queryApi,
  toEventFilterInput,
  toEventGroupingInput,
  withDateRule,
} from "./events-api.utilities";

import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  FilterOperator,
} from "../../../../../graphql/generated/operations";

// A record over the generated type: the API's enum gaining or losing a member
// fails to compile here until the list is brought up to date.
const API_OPERATORS: Readonly<Record<FilterOperator, true>> = {
  BETWEEN: true,
  CONTAINS: true,
  EQ: true,
  GT: true,
  GTE: true,
  HAS_ALL_OF: true,
  HAS_ANY_OF: true,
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
        days: ["2026-01-01", "2026-01-31"] as const,
        page: { number: 1, size: 10 },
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

    it("writes nothing for an empty tree or none", () => {
      expect(toEventFilterInput(filterGroup("and"))).toBeNull();
      expect(toEventFilterInput(undefined)).toBeNull();
    });

    it("writes one has-any-of rule over two branches of a root, unsplit", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "and",
            tagRule("body", "has_any_of", ["planet", "asteroid"]),
          ),
        ),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "HAS_ANY_OF",
            path: ["tag:tag-body"],
            values: ["tag-planet", "tag-asteroid"],
          },
        ],
      });
    });

    it("writes a group's rules with the combinator in capitals and values as text", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            tagRule("body", "is_any_of", ["mars"]),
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
            path: ["tag:tag-body"],
            values: ["tag-mars"],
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
            filterGroup("or", tagRule("body", "is_any_of", ["sun"])),
            {
              ...tagRule("aspect", "is_any_of", ["simple"]),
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
                path: ["tag:tag-body"],
                values: ["tag-sun"],
              },
            ],
          },
        ],
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            negated: true,
            path: ["tag:tag-aspect"],
            values: ["tag-simple"],
          },
        ],
      });
    });

    it("leaves out the rules that are not finished, and the groups they empty", () => {
      const unfinished = filterGroup(
        "and",
        fieldRule("tag:tag-body", "", ["tag-mars"]),
        fieldRule("tag:tag-body", "bogus", ["tag-mars"]),
        fieldRule("tag:tag-body", "constructor", ["tag-mars"]),
        fieldRule("tag:tag-body", "__proto__", ["tag-mars"]),
        fieldRule("tag:tag-body", "is_any_of", []),
        fieldRule("tag:tag-body", "is_any_of", undefined),
        fieldRule("tag:tag-body", "is_any_of", [null]),
        fieldRule("hour", "between", [22, null]),
        fieldRule("text", "contains", ""),
        filterGroup("or"),
      );

      expect(toEventFilterInput(unfinished)).toBeNull();
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            fieldRule("tag:tag-body", "is_any_of", []),
            tagRule("body", "is_any_of", ["saturn"]),
          ),
        ),
      ).toStrictEqual({
        combinator: "OR",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:tag-body"],
            values: ["tag-saturn"],
          },
        ],
      });
    });

    it("writes a lone rule as a group of one", () => {
      expect(
        toEventFilterInput(tagRule("body", "is_none_of", ["moon"])),
      ).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_NONE_OF",
            path: ["tag:tag-body"],
            values: ["tag-moon"],
          },
        ],
      });
    });

    it("writes a group that holds only nested groups with no rules of its own", () => {
      expect(
        toEventFilterInput(
          filterGroup(
            "or",
            filterGroup("and", tagRule("body", "is_any_of", ["sun"])),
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
                path: ["tag:tag-body"],
                values: ["tag-sun"],
              },
            ],
          },
        ],
      });
    });
  });

  describe(withDateRule, () => {
    const DAYS: [string, string] = ["2026-12-01", "2026-12-31"];
    const DATE: EventFilterRuleInput = {
      filterOperator: "BETWEEN",
      path: ["date"],
      values: [...DAYS],
    };

    it("leads a filter's rules with the layout's days, or stands alone without one", () => {
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };

      expect(withDateRule(null, DAYS)).toStrictEqual({
        combinator: "AND",
        rules: [DATE],
      });
      expect(
        withDateRule({ combinator: "AND", rules: [hour] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE, hour] });
    });

    it("keeps no date rule of the link's own, which would narrow the events below the range the page shows", () => {
      const link: EventFilterRuleInput = {
        filterOperator: "BETWEEN",
        path: ["date"],
        values: ["2026-12-01", "2026-12-15"],
      };
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };

      expect(
        withDateRule({ combinator: "AND", rules: [link, hour] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE, hour] });
      expect(
        withDateRule({ combinator: "AND", rules: [link] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE] });
    });

    it("nests an OR beneath the AND that holds the days", () => {
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };
      const or: EventFilterGroupInput = { combinator: "OR", rules: [hour] };

      expect(withDateRule(or, DAYS)).toStrictEqual({
        combinator: "AND",
        groups: [or],
        rules: [DATE],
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
});
