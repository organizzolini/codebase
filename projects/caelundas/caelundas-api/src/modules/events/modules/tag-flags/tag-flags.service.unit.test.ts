import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import { TAG_BRANCHES_SQL } from "./tag-flags.constants";
import { TagFlagsService } from "./tag-flags.service";

import type { EventFilterRuleEntity } from "../filtering/modules/rules/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { TagInputs } from "./tag-flags.types";

const query = vi.fn<(sql: string) => Promise<unknown[]>>();

const RULE = {
  operator: "is_any_of",
  path: ["tag:root"],
  values: ["header", "leaf"],
};

/** A group of rules under one combinator. */
function group(
  rules: EventFilterRuleEntity[],
  groups: EventFilterGroupEntity[] = [],
): EventFilterGroupEntity {
  return { combinator: EventFilterCombinator.OR, groups, rules };
}

/** An any-of rule on the Sign field. */
function rule(
  values: string[],
  extra: Partial<EventFilterRuleEntity> = {},
): EventFilterRuleEntity {
  return {
    operator: extra.operator ?? "is_any_of",
    path: extra.path ?? ["tag:sign"],
    values,
    ...(extra.negated === undefined ? {} : { negated: extra.negated }),
  };
}

describe(TagFlagsService, () => {
  let service: TagFlagsService;

  /** Sanitizes `inputs` with the ids in `blocked` kept out of both menus, and the sign branches `branches` reads. */
  const sanitize = async (
    inputs: TagInputs,
    blocked: string[] = ["header"],
    branches: Record<string, string> = {},
  ): Promise<TagInputs> => {
    query
      .mockResolvedValueOnce(
        blocked.map((id) => ({
          id,
          is_filterable: false,
          is_groupable: false,
        })),
      )
      .mockResolvedValue(
        Object.entries(branches).map(([tag, branch]) => ({
          branch_id: branch,
          root_id: "sign",
          tag_id: tag,
        })),
      );

    return service.sanitize(inputs);
  };

  /** The filter `sanitize` leaves. */
  const filterOf = async (
    inputs: TagInputs,
    blocked?: string[],
    branches?: Record<string, string>,
  ): Promise<EventFilterGroupEntity | null | undefined> => {
    const { filter } = await sanitize(inputs, blocked, branches);

    return filter;
  };

  /** The color level `sanitize` leaves. */
  const colorOf = async (
    colorBy: EventGroupLevelEntity,
  ): Promise<EventGroupLevelEntity | null | undefined> => {
    const result = await sanitize({ colorBy });

    return result.colorBy;
  };

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(TagFlagsService, {
      providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
    }));
  });

  it("reads no flag when there is nothing to clean", async () => {
    await expect(service.sanitize({})).resolves.toStrictEqual({});
    expect(query).not.toHaveBeenCalled();
  });

  it("splits an any-of rule by branch after reading the tag graph", async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { branch_id: "transit", root_id: "root", tag_id: "transit" },
      { branch_id: "zodiac", root_id: "root", tag_id: "aries" },
    ]);

    const { filter } = await service.sanitize({
      filter: {
        combinator: "and",
        rules: [
          {
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["transit", "aries"],
          },
        ],
      } as never,
    });

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("drops silently what the flags keep out of the filter, the levels and the color", async () => {
    query.mockResolvedValue([
      { id: "no-filter", is_filterable: false, is_groupable: true },
      { id: "no-group", is_filterable: true, is_groupable: false },
    ]);

    await expect(
      service.sanitize({
        colorBy: { field: "tag:root", parent: "no-group" },
        filter: {
          combinator: "and",
          rules: [
            {
              operator: "is_any_of",
              path: ["tag:root"],
              values: ["no-filter", "no-group"],
            },
          ],
        } as never,
        levels: [
          { field: "tag:root", parent: "no-filter" },
          { field: "tag:root", parent: "no-group" },
        ],
      }),
    ).resolves.toStrictEqual({
      colorBy: null,
      filter: {
        combinator: "and",
        groups: [],
        rules: [
          {
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["no-group"],
          },
        ],
      },
      levels: [{ field: "tag:root", parent: "no-filter" }],
    });
  });

  describe("a filter", () => {
    it("drops a blocked tag from a rule and keeps the rest", async () => {
      const filter = await filterOf({
        filter: { combinator: EventFilterCombinator.AND, rules: [RULE] },
      });

      expect(filter?.rules).toStrictEqual([{ ...RULE, values: ["leaf"] }]);
    });

    it("drops a rule left with none of its values, in nested groups too", async () => {
      const filter = await filterOf({
        filter: {
          combinator: EventFilterCombinator.OR,
          groups: [
            {
              combinator: EventFilterCombinator.AND,
              rules: [{ ...RULE, values: ["header"] }],
            },
          ],
          rules: [{ ...RULE, values: ["header"] }],
        },
      });

      expect(filter?.rules).toStrictEqual([]);
      expect(filter?.groups?.[0]?.rules).toStrictEqual([]);
    });

    it("leaves other fields, rules with no values and an allowed filter alone", async () => {
      const date = { operator: "between", path: ["date"], values: ["header"] };
      const empty = { operator: "is_any_of", path: ["tag:root"], values: [] };
      const filter: EventFilterGroupEntity = {
        combinator: EventFilterCombinator.AND,
        rules: [date, empty],
      };
      const kept = await filterOf({ filter });
      const allowed = await filterOf({ filter }, []);
      const none = await filterOf({ filter: null });
      const unset = await filterOf({ filter: undefined, levels: [] });

      expect(kept?.rules).toStrictEqual([date, empty]);
      expect(allowed).toBe(filter);
      expect(none).toBeNull();
      expect(unset).toBeUndefined();
    });

    it("keeps a rule's negation when it is set", async () => {
      const filter = await filterOf({
        filter: {
          combinator: EventFilterCombinator.AND,
          rules: [{ ...RULE, negated: true }],
        },
      });

      expect(filter?.rules).toStrictEqual([
        { ...RULE, negated: true, values: ["leaf"] },
      ]);
    });

    it("reads a filter with no rules or groups, and a rule with no values", async () => {
      const bare = await filterOf({
        filter: { combinator: EventFilterCombinator.AND },
      });
      const noValues = await filterOf({
        filter: {
          combinator: EventFilterCombinator.AND,
          rules: [{ operator: "is_set", path: ["tag:root"] }],
        },
      });

      expect(bare).toStrictEqual({
        combinator: EventFilterCombinator.AND,
        groups: [],
        rules: [],
      });
      expect(noValues?.rules).toStrictEqual([
        { operator: "is_set", path: ["tag:root"] },
      ]);
    });
  });

  describe("a color level", () => {
    it("drops a level whose parent or root is blocked", async () => {
      await expect(
        colorOf({ field: "tag:root", parent: "header" }),
      ).resolves.toBeNull();
      await expect(colorOf({ field: "tag:header" })).resolves.toBeNull();
    });

    it("passes no level through as none", async () => {
      await expect(sanitize({ colorBy: null })).resolves.toMatchObject({
        colorBy: null,
      });
    });

    it("drops a blocked tag from a level's picks, and the level when none is left", async () => {
      await expect(
        colorOf({ field: "tag:root", tags: ["header", "leaf"] }),
      ).resolves.toStrictEqual({ field: "tag:root", tags: ["leaf"] });
      await expect(
        colorOf({ field: "tag:root", tags: ["header"] }),
      ).resolves.toBeNull();
    });

    it("keeps a level that names no blocked tag, a calendar field, and a level's depth and parent", async () => {
      const level = { field: "tag:root", parent: "leaf" };
      const full = {
        depth: 2,
        field: "tag:root",
        parent: "leaf",
        tags: ["leaf"],
      };

      await expect(colorOf(level)).resolves.toBe(level);
      await expect(colorOf({ field: "day" })).resolves.toStrictEqual({
        field: "day",
      });
      await expect(colorOf(full)).resolves.toStrictEqual(full);
    });
  });

  describe("group levels", () => {
    it("drops the levels that name a blocked tag and keeps the others in order", async () => {
      const { levels } = await sanitize({
        levels: [
          { field: "day" },
          { field: "tag:root", parent: "header" },
          { field: "tag:root" },
        ],
      });

      expect(levels).toStrictEqual([{ field: "day" }, { field: "tag:root" }]);
    });

    it("passes none, or nothing blocked, through", async () => {
      const none = await sanitize({ levels: null });
      const allowed = await sanitize({ levels: [{ field: "day" }] }, []);

      expect(none.levels).toBeNull();
      expect(allowed.levels).toStrictEqual([{ field: "day" }]);
    });
  });

  describe("branches", () => {
    const branches = {
      aries: "zodiac",
      decan: "transit",
      taurus: "zodiac",
      transit: "transit",
    };

    /** The filter sanitized with no tag blocked and the sign branches read. */
    const split = async (
      filter: EventFilterGroupEntity,
    ): Promise<EventFilterGroupEntity | null | undefined> =>
      filterOf({ filter }, [], branches);

    it("keeps the tags of each branch together as alternatives and requires every branch", async () => {
      await expect(
        split(group([rule(["transit", "aries", "taurus"])])),
      ).resolves.toStrictEqual({
        combinator: "or",
        groups: [
          {
            combinator: "and",
            groups: [],
            rules: [rule(["transit"]), rule(["aries", "taurus"])],
          },
        ],
        rules: [],
      });
    });

    it("leaves a rule whose tags share one branch, or that picks one tag, alone", async () => {
      const filter = group([rule(["aries", "taurus"]), rule(["transit"])]);

      await expect(split(filter)).resolves.toStrictEqual({
        combinator: filter.combinator,
        groups: [],
        rules: filter.rules,
      });
    });

    it("leaves negated rules, other operators and other fields alone", async () => {
      const rules = [
        rule(["transit", "aries"], { negated: true }),
        rule(["transit", "aries"], { operator: "is_none_of" }),
        rule(["transit", "aries"], { path: ["weekday"] }),
      ];
      const result = await split(group(rules));

      expect(result?.rules).toStrictEqual(rules);
    });

    it("splits the rules of nested groups too, and keeps a tag no branch is known for with the first", async () => {
      const result = await split(
        group([], [group([rule(["transit", "aries", "unknown"])])]),
      );

      expect(result?.groups?.[0]?.groups?.[0]?.rules).toStrictEqual([
        rule(["transit", "unknown"]),
        rule(["aries"]),
      ]);
    });

    it("reads the branches only for an any-of rule on several tags, in a nested group too", async () => {
      await sanitize({ filter: group([rule(["aries"])]) });

      expect(query).not.toHaveBeenCalledWith(TAG_BRANCHES_SQL);

      await sanitize({ filter: group([], [group([rule(["a", "b"])])]) });

      expect(query).toHaveBeenCalledWith(TAG_BRANCHES_SQL);
    });

    it("copes with filters that omit rules or groups, and rules that omit values or a known field", async () => {
      const bare: EventFilterGroupEntity = {
        combinator: EventFilterCombinator.AND,
      };
      const noValues: EventFilterRuleEntity = {
        operator: "is_any_of",
        path: ["tag:sign"],
      };
      const otherField = rule(["a", "b"], { path: ["tag:planet"] });
      const nested = await split({
        combinator: EventFilterCombinator.AND,
        groups: [bare],
        rules: [otherField],
      });
      const missing = await split(group([noValues]));
      const unknownField = await split(group([otherField]));

      expect(nested?.groups).toStrictEqual([
        { combinator: EventFilterCombinator.AND, groups: [], rules: [] },
      ]);
      expect(missing?.rules).toStrictEqual([noValues]);
      expect(unknownField?.rules).toStrictEqual([otherField]);
    });

    it("carries an explicit false negation to each split rule", async () => {
      const result = await split(
        group([rule(["transit", "aries"], { negated: false })]),
      );

      expect(result?.groups?.[0]?.rules).toStrictEqual([
        rule(["transit"], { negated: false }),
        rule(["aries"], { negated: false }),
      ]);
    });
  });
});
