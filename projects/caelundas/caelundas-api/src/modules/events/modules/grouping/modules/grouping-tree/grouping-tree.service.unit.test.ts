import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { GroupingLabelsService } from "../grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import { GroupingTreeService } from "./grouping-tree.service";

import type { EventRecord } from "../../../calendar-events/calendar-events.types";
import type { EventGroupKeyEntity } from "../../grouping.entities";
import type { EventGroupLevel, GroupNode } from "../../grouping.types";
import type { GraphQLData } from "@codebase/interface";

/** A derived group key. */
function derivedKey(key: string): GraphQLData<EventGroupKeyEntity> {
  return { key, label: null, path: null, rank: null };
}

/** An event with a list of group keys for each level. */
function event(
  id: string,
  groups: GraphQLData<EventGroupKeyEntity>[][],
): EventRecord {
  return createEventRecord({ groups, id });
}

const LABELS = new GroupingLabelsService();

/** Writes a derived key as its heading. */
function format(field: string, key: string): string {
  return LABELS.formatDerivedKey(field, key);
}

/** The ids of a group list. */
function ids(nodes: readonly GroupNode[]): string[] {
  return nodes.map(({ id }) => id);
}

/** A level with the fields a test does not set left empty. */
function level(
  field: string,
  more: Partial<EventGroupLevel> = {},
): EventGroupLevel {
  return { field, tags: [], ...more };
}

/** A tag's group key, ranked by its path. */
function tagKey(
  id: string,
  path: string,
  rank: null | string = path,
): GraphQLData<EventGroupKeyEntity> {
  return { key: id, label: path.split(" / ").at(-1) ?? path, path, rank };
}

const NAMES = new Map([
  ["mars", "Mars"],
  ["planet", "Planet"],
]);

/** The children of the group with a key, or none when the list holds no such group. */
function under(nodes: readonly GroupNode[], key: string): GroupNode[] {
  return nodes.find((node) => node.key === key)?.children ?? [];
}

describe(GroupingTreeService, () => {
  const service = new GroupingTreeService(
    new NaturalOrderService(),
    new GroupingPeriodsService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GroupingTreeService, {
      providers: [GroupingPeriodsService, NaturalOrderService],
    });

    expect(instance).toBeInstanceOf(GroupingTreeService);
  });

  describe("buildGroupTree", () => {
    it("splits the events into a group a key, in rank order, an event in every group it has a key for", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars", "0 / 1");
      const venus = tagKey("venus", "Planet / Venus", "0 / 2");
      const tree = service.buildGroupTree(
        [
          event("a", [[venus]]),
          event("b", [[mars, venus, venus]]),
          event("c", [[mars]]),
        ],
        [level("tag:planet")],
        { format, names: NAMES },
      );

      expect(ids(tree)).toStrictEqual(["/0:mars", "/0:venus"]);
      expect(tree.map(({ count }) => count)).toStrictEqual([2, 2]);
      expect(tree[1]?.events.map(({ id }) => id)).toStrictEqual(["a", "b"]);
      expect(tree[0]).toMatchObject({ key: "mars", label: "Mars" });
    });

    it("puts the events with no key last, in a group named after the root", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [event("a", [[]]), event("b", [[tagKey("mars", "Planet / Mars")]])],
        [level("tag:planet")],
        { format, names: NAMES },
      );

      expect(tree.map(({ key }) => key)).toStrictEqual(["mars", null]);
      expect(tree[1]).toMatchObject({ id: "/0:", label: "No Planet" });
    });

    it("names the group of a level by the parent tag, the field, or the all-tags field", () => {
      expect.hasAssertions();

      const lacking = [event("a", [[]])];

      expect(
        service.buildGroupTree(
          lacking,
          [level("tag:planet", { parent: "mars" })],
          {
            format,
            names: NAMES,
          },
        )[0]?.label,
      ).toBe("No Mars");
      expect(
        service.buildGroupTree(lacking, [level("tag:other")], {
          format,
          names: NAMES,
        })[0]?.label,
      ).toBe("No tag:other");
      expect(
        service.buildGroupTree(lacking, [level("tag:*")], {
          format,
          names: NAMES,
        })[0]?.label,
      ).toBe("No Tags");
    });

    it("nests a level inside each group of the one before", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [
          event("a", [[derivedKey("2026-03")], [derivedKey("2026-03-04")]]),
          event("b", [[derivedKey("2026-03")], [derivedKey("2026-03-02")]]),
        ],
        [level("month"), level("day")],
        { format, names: NAMES },
      );

      expect(ids(tree)).toStrictEqual(["/0:2026-03"]);
      expect(ids(tree[0]?.children ?? [])).toStrictEqual([
        "/0:2026-03/1:2026-03-02",
        "/0:2026-03/1:2026-03-04",
      ]);
      expect(tree[0]?.children[0]).toMatchObject({
        label: "Monday, March 2, 2026",
        rank: "2026-03-02",
      });
    });

    it("splits only the group of the parent tag a refining level names", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const venus = tagKey("venus", "Planet / Venus");
      const retrograde = tagKey("retrograde", "Planet / Mars / Retrograde");
      const tree = service.buildGroupTree(
        [
          event("a", [[mars], [retrograde]]),
          event("b", [[venus], [retrograde]]),
        ],
        [level("tag:planet"), level("tag:planet", { parent: "mars" })],
        { format, names: NAMES },
      );

      expect(tree[0]?.children.map(({ key }) => key)).toStrictEqual([
        "retrograde",
      ]);
      expect(tree[1]?.children).toStrictEqual([]);
    });

    it("splits a level over every root's tags beneath the tag of its parent group, and stops where none is left", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const retrograde = tagKey("retrograde", "Planet / Mars / Retrograde");
      const tree = service.buildGroupTree(
        [
          event("a", [[mars], [retrograde]]),
          event("b", [[mars], [retrograde]]),
          event("c", [[]]),
        ],
        [level("tag:*", { depth: 2 }), level("tag:*", { depth: 3 })],
        { format, names: NAMES },
      );

      expect(tree.map(({ key }) => key)).toStrictEqual(["mars", null]);
      expect(tree[0]?.children.map(({ key }) => key)).toStrictEqual([
        "retrograde",
      ]);
      // The "No Tags" group has no tag to look beneath.
      expect(tree[1]?.children).toStrictEqual([]);
    });

    it("keeps a group whole when no event of it has a tag beneath its own", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const tree = service.buildGroupTree(
        [event("a", [[mars], []])],
        [level("tag:*", { depth: 1 }), level("tag:*", { depth: 2 })],
        { format, names: NAMES },
      );

      expect(tree[0]?.children).toStrictEqual([]);
    });

    it("names a no group beneath a scoped parent after the parent", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const retrograde = tagKey("retrograde", "Planet / Mars / Retrograde");
      const tree = service.buildGroupTree(
        [event("a", [[mars], [retrograde]]), event("b", [[mars], []])],
        [level("tag:*", { depth: 1 }), level("tag:*", { depth: 2 })],
        { format, names: NAMES },
      );

      expect(tree[0]?.children.map(({ label }) => label)).toStrictEqual([
        "Retrograde",
        "No Mars",
      ]);
    });

    it("treats an event with no list of keys at a level as lacking, and a derived key as beneath no tag", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const lacking = service.buildGroupTree(
        [event("a", [])],
        [level("tag:planet")],
        {
          format,
          names: NAMES,
        },
      );
      const scoped = service.buildGroupTree(
        [event("b", [[mars], [derivedKey("2026")]])],
        [level("tag:*", { depth: 1 }), level("tag:*", { depth: 2 })],
        { format, names: NAMES },
      );

      expect(lacking.map(({ label }) => label)).toStrictEqual(["No Planet"]);
      expect(scoped[0]?.children).toStrictEqual([]);
    });

    it("gives each group the id the web gives it, which the web's tree test pins to the same list", () => {
      expect.hasAssertions();

      const simple = tagKey("tag-simple", "Aspect / Simple");
      const mars = tagKey("tag-mars", "Body / Mars");
      const venus = tagKey("tag-venus", "Body / Venus");
      const saturn = tagKey("tag-saturn", "Body / Saturn");
      const mercury = tagKey("tag-mercury", "Body / Mercury");
      const sun = tagKey("tag-sun", "Body / Sun");
      const tree = service.buildGroupTree(
        [
          event("a", [[simple], [mars, venus]]),
          event("b", [[simple], [saturn]]),
          event("c", [[], [mercury]]),
          event("d", [[], [sun]]),
          event("e", [[], [venus]]),
        ],
        [level("tag:tag-aspect"), level("tag:tag-body")],
        { format, names: new Map([["tag-aspect", "Aspect"]]) },
      );
      const flatten = (nodes: readonly GroupNode[]): string[] =>
        nodes.flatMap((node) => [node.id, ...flatten(node.children)]);

      expect(flatten(tree)).toStrictEqual([
        "/0:tag-simple",
        "/0:tag-simple/1:tag-mars",
        "/0:tag-simple/1:tag-saturn",
        "/0:tag-simple/1:tag-venus",
        "/0:",
        "/0:/1:tag-mercury",
        "/0:/1:tag-sun",
        "/0:/1:tag-venus",
      ]);
    });

    it("names a tag group by its key when its key has no label", () => {
      expect.hasAssertions();

      const unlabelled: GraphQLData<EventGroupKeyEntity> = {
        key: "mars",
        label: null,
        path: "Planet / Mars",
        rank: "0",
      };
      const [group] = service.buildGroupTree(
        [event("a", [[unlabelled]])],
        [level("tag:planet")],
        { format, names: NAMES },
      );

      expect(group?.label).toBe("mars");
    });

    it("returns no groups for no levels", () => {
      expect.hasAssertions();

      expect(
        service.buildGroupTree([event("a", [])], [], { format, names: NAMES }),
      ).toStrictEqual([]);
    });
  });

  describe("days", () => {
    const MONTHS = [derivedKey("2026-03"), derivedKey("2026-04")];
    const DAYS = [
      "2026-03-30",
      "2026-03-31",
      "2026-04-01",
      "2026-04-02",
      "2026-04-03",
    ].map((key) => derivedKey(key));

    it("holds only the parent period's days under it, with each day's id unchanged", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [event("a", [MONTHS, DAYS])],
        [level("during-month"), level("during-day")],
        { format, names: NAMES },
      );

      expect(under(tree, "2026-03").map(({ key }) => key)).toStrictEqual([
        "2026-03-30",
        "2026-03-31",
      ]);
      expect(under(tree, "2026-04").map(({ key }) => key)).toStrictEqual([
        "2026-04-01",
        "2026-04-02",
        "2026-04-03",
      ]);
      expect(ids(under(tree, "2026-03"))).toStrictEqual([
        "/0:2026-03/1:2026-03-30",
        "/0:2026-03/1:2026-03-31",
      ]);
    });

    it("gives each During group its own period's days, cut to its parent's", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [event("a", [MONTHS, DAYS])],
        [level("during-month"), level("during-day")],
        { format, names: NAMES },
      );

      expect(tree.map(({ days }) => days)).toStrictEqual([
        ["2026-03-01", "2026-03-31"],
        ["2026-04-01", "2026-04-30"],
      ]);
      expect(under(tree, "2026-03")[0]?.days).toStrictEqual([
        "2026-03-30",
        "2026-03-30",
      ]);
    });

    it("cuts a week that crosses into the parent month to the parent's days", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [event("a", [MONTHS, [derivedKey("2026-03-29")]])],
        [level("during-month"), level("during-week")],
        { format, names: NAMES },
      );

      expect(
        under(tree, "2026-04").find(({ key }) => key === "2026-03-29")?.days,
      ).toStrictEqual(["2026-04-01", "2026-04-04"]);
    });

    it("keeps the limit through a level between two During levels", () => {
      expect.hasAssertions();

      const mars = tagKey("mars", "Planet / Mars");
      const tree = service.buildGroupTree(
        [event("a", [MONTHS, [mars], DAYS])],
        [level("during-month"), level("tag:planet"), level("during-day")],
        { format, names: NAMES },
      );

      expect(
        under(under(tree, "2026-04"), "mars").map(({ key }) => key),
      ).toStrictEqual(["2026-04-01", "2026-04-02", "2026-04-03"]);
      expect(
        under(under(tree, "2026-03"), "mars").map(({ key }) => key),
      ).toStrictEqual(["2026-03-30", "2026-03-31"]);
    });

    it("lists every day a Start group's event covers, those past the Start month included, as intended", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [
          event("a", [
            [derivedKey("2026-01")],
            ["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-02"].map(
              (key) => derivedKey(key),
            ),
          ]),
        ],
        [level("month"), level("during-day")],
        { format, names: NAMES },
      );

      expect(under(tree, "2026-01").map(({ key }) => key)).toStrictEqual([
        "2026-01-30",
        "2026-01-31",
        "2026-02-01",
        "2026-02-02",
      ]);
    });

    it("gives no days to a tree with no During level", () => {
      expect.hasAssertions();

      const tree = service.buildGroupTree(
        [event("a", [[tagKey("mars", "Planet / Mars")]])],
        [level("tag:planet")],
        { format, names: NAMES },
      );

      expect(tree[0]).not.toHaveProperty("days");
    });
  });
});
