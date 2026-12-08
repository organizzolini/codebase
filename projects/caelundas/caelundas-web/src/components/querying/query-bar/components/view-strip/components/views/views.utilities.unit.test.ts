import { describe, expect, it } from "vitest";

import { toEventFilterInput } from "../../../../../../calendar/events-calendar/components/events-api/events-api.utilities";

import { toView } from "./views.utilities";

describe(toView, () => {
  it("reads a view the API answered as the builder's tree, rules first then groups", () => {
    const view = toView({
      description: "Planets and signs.",
      filter: {
        combinator: "OR",
        groups: [
          {
            combinator: "AND",
            groups: null,
            rules: [
              {
                negated: true,
                operator: "is_none_of",
                path: ["tag:tag-body"],
                values: ["tag-moon"],
              },
            ],
          },
        ],
        rules: [
          {
            negated: false,
            operator: "is_any_of",
            path: ["tag:tag-aspect"],
            values: ["tag-ingress"],
          },
        ],
      },
      id: "planet-sign-events",
      name: "Planet-sign events",
    });

    expect(view).toStrictEqual({
      description: "Planets and signs.",
      filter: {
        combinator: "or",
        id: "planet-sign-events-0",
        rules: [
          {
            id: "planet-sign-events-0-0",
            operator: "is_any_of",
            path: ["tag:tag-aspect"],
            type: "rule",
            value: ["tag-ingress"],
          },
          {
            combinator: "and",
            id: "planet-sign-events-0-1",
            rules: [
              {
                id: "planet-sign-events-0-1-0",
                negated: true,
                operator: "is_none_of",
                path: ["tag:tag-body"],
                type: "rule",
                value: ["tag-moon"],
              },
            ],
            type: "group",
          },
        ],
        type: "group",
      },
      id: "planet-sign-events",
      name: "Planet-sign events",
    });
  });

  it("writes back to the input it was read from", () => {
    const filter = {
      combinator: "AND" as const,
      rules: [
        {
          negated: false,
          operator: "is_any_of",
          path: ["tag:tag-aspect"],
          values: ["tag-ingress"],
        },
      ],
    };

    expect(
      toEventFilterInput(
        toView({
          description: "",
          filter: { ...filter, groups: null },
          id: "any",
          name: "Any",
        }).filter,
      ),
    ).toStrictEqual({
      combinator: "AND",
      rules: [
        {
          filterOperator: "IS_ANY_OF",
          path: ["tag:tag-aspect"],
          values: ["tag-ingress"],
        },
      ],
    });
  });

  it("reads a rule with no values as one with none to pick from", () => {
    const { filter } = toView({
      description: "",
      filter: {
        combinator: "AND",
        groups: null,
        rules: [
          { negated: null, operator: "eq", path: ["text"], values: null },
        ],
      },
      id: "empty",
      name: "Empty",
    });

    expect(filter.rules).toStrictEqual([
      {
        id: "empty-0-0",
        operator: "eq",
        path: ["text"],
        type: "rule",
        value: [],
      },
    ]);
  });

  it("reads a group that holds only nested groups", () => {
    const { filter } = toView({
      description: "",
      filter: {
        combinator: "OR",
        groups: [
          {
            combinator: "AND",
            groups: null,
            rules: [
              {
                negated: false,
                operator: "is_any_of",
                path: ["tag:tag-aspect"],
                values: ["tag-ingress"],
              },
            ],
          },
        ],
        rules: null,
      },
      id: "nested",
      name: "Nested",
    });

    expect(filter.rules).toHaveLength(1);
    expect(filter.rules[0]).toMatchObject({ id: "nested-0-0", type: "group" });
  });
});
