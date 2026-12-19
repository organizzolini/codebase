import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";

import { GroupableService } from "./groupable.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../tags/tags.types";

const BLOCKED = new Set(["header"]);

/** The service over a graph of the given roots. */
async function build(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: GroupableService; tags: TagsService }> {
  const { index, service: tags } = await createTags(roots);

  return { index, service: new GroupableService(tags), tags };
}

describe(GroupableService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupableService, {
      mocks: [TagsService],
    });

    expect(instance).toBeInstanceOf(GroupableService);
  });

  it("reads no flag when there is nothing to clean", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(service.sanitize(index, undefined)).toStrictEqual({
      levels: undefined,
    });
    expect(service.sanitize(index, null)).toStrictEqual({
      levels: null,
    });
  });

  it("translates tag keys to ids, keeping calendar fields, unknown keys, and groupable picks", async () => {
    expect.hasAssertions();

    const rootId = "0199b1a0-0000-7000-8000-000000000010";
    const keptId = "0199b1a0-0000-7000-8000-000000000011";
    const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
    const { index, service } = await build([
      {
        flags: { isGroupable: false },
        id: hiddenId,
        key: "no-group",
        name: "Hidden",
      },
      {
        children: [{ id: keptId, key: "root_kept", name: "Kept" }],
        id: rootId,
        key: "root",
        name: "Root",
      },
    ]);

    expect(
      service.sanitize(index, [
        { field: "tag:root", parent: "root_kept" },
        { field: "tag:root", parent: "sign_zodiac_nowhere" },
        { depth: 2, field: "tag:*" },
        { field: "day" },
        {
          field: "month",
          tags: [
            "month_2026_03",
            "end_month_2026_04",
            "end-month",
            "during-day",
          ],
        },
        {
          field: "tag:root",
          tags: ["root_kept", "sign_zodiac_nowhere"],
        },
        { field: "tag:no-group", tags: ["root_kept"] },
      ]),
    ).toStrictEqual({
      levels: [
        { field: `tag:${rootId}`, parent: keptId },
        { field: `tag:${rootId}`, parent: "" },
        { depth: 2, field: "tag:*" },
        { field: "day" },
        {
          field: "month",
          tags: [
            "month_2026_03",
            "end_month_2026_04",
            "end-month",
            "during-day",
          ],
        },
        { field: `tag:${rootId}`, tags: [keptId, ""] },
        { field: `tag:${hiddenId}`, tags: [keptId] },
      ],
    });
  });

  it("rejects a level naming a tag the isGroupable flag keeps out, naming its key", async () => {
    expect.hasAssertions();

    const rootId = "0199b1a0-0000-7000-8000-000000000010";
    const keptId = "0199b1a0-0000-7000-8000-000000000011";
    const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
    const { index, service } = await build([
      {
        flags: { isGroupable: false },
        id: hiddenId,
        key: "no-group",
        name: "Hidden",
      },
      {
        children: [{ id: keptId, key: "root_kept", name: "Kept" }],
        id: rootId,
        key: "root",
        name: "Root",
      },
    ]);

    expect(() => service.sanitize(index, [{ field: "tag:no-group" }])).toThrow(
      /no-group.*isGroupable/u,
    );
    expect(() =>
      service.sanitize(index, [{ field: "tag:root", parent: "no-group" }]),
    ).toThrow(/no-group.*isGroupable/u);
    expect(() =>
      service.sanitize(index, [
        { field: "tag:root", tags: ["no-group", "root_kept"] },
      ]),
    ).toThrow(/no-group.*isGroupable/u);
  });

  it("resolves stored tags starting with a time prefix before checking time entries", async () => {
    expect.hasAssertions();

    const blockedSolsticeId = "0199b1a0-0000-7000-8000-000000000020";
    const allowedSolsticeId = "0199b1a0-0000-7000-8000-000000000021";
    const { index: blockedIndex, service: blockedService } = await build([
      {
        flags: { isGroupable: false },
        id: blockedSolsticeId,
        key: "day_solstice",
        name: "Day Solstice",
      },
    ]);
    const { index: allowedIndex, service: allowedService } = await build([
      {
        flags: { isGroupable: true },
        id: allowedSolsticeId,
        key: "day_solstice",
        name: "Day Solstice",
      },
    ]);

    expect(() =>
      blockedService.sanitize(blockedIndex, [
        { field: "tag:*", tags: ["day_solstice"] },
      ]),
    ).toThrow(/day_solstice.*isGroupable/u);
    expect(
      allowedService.sanitize(allowedIndex, [
        { field: "tag:*", tags: ["day_solstice"] },
      ]).levels,
    ).toStrictEqual([{ field: "tag:*", tags: [allowedSolsticeId] }]);
  });

  describe("level filtering", () => {
    const service = new GroupableService(createMock<TagsService>());

    describe("keepLevel", () => {
      it("rejects a level whose parent or root is blocked", () => {
        expect(() =>
          service.keepLevel({ field: "tag:root", parent: "header" }, BLOCKED),
        ).toThrow(/header.*isGroupable/u);
        expect(() =>
          service.keepLevel({ field: "tag:header" }, BLOCKED),
        ).toThrow(/header.*isGroupable/u);
        expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      });

      it("rejects a level naming a blocked tag in its picks", () => {
        expect(() =>
          service.keepLevel(
            { field: "tag:root", tags: ["header", "leaf"] },
            BLOCKED,
          ),
        ).toThrow(/header.*isGroupable/u);
        expect(() =>
          service.keepLevel({ field: "tag:root", tags: ["header"] }, BLOCKED),
        ).toThrow(/header.*isGroupable/u);
        expect(() =>
          service.keepLevel(
            { field: "tag:header", tags: ["header", "leaf"] },
            BLOCKED,
          ),
        ).toThrow(/header.*isGroupable/u);
      });

      it("keeps explicitly groupable children of a blocked root", () => {
        expect(
          service.keepLevel({ field: "tag:header", tags: ["leaf"] }, BLOCKED),
        ).toStrictEqual({ field: "tag:header", tags: ["leaf"] });
      });

      it("keeps a level that names no blocked tag, and a calendar field", () => {
        const level = { field: "tag:root", parent: "leaf" };

        expect(service.keepLevel(level, BLOCKED)).toBe(level);
        expect(service.keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
          field: "day",
        });
      });
    });

    describe("sanitizeLevels", () => {
      it("rejects levels that name a blocked tag", () => {
        expect(() =>
          service.sanitizeLevels(
            [
              { field: "day" },
              { field: "tag:root", parent: "header" },
              { field: "tag:root" },
            ],
            BLOCKED,
          ),
        ).toThrow(/header.*isGroupable/u);
      });

      it("passes none, or nothing blocked, through", () => {
        expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
        expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
        expect(
          service.sanitizeLevels([{ field: "day" }], new Set()),
        ).toStrictEqual([{ field: "day" }]);
      });
    });

    describe("optional parts", () => {
      it("keeps a level's depth and parent when they are set", () => {
        expect(
          service.keepLevel(
            { depth: 2, field: "tag:root", parent: "leaf", tags: ["leaf"] },
            BLOCKED,
          ),
        ).toStrictEqual({
          depth: 2,
          field: "tag:root",
          parent: "leaf",
          tags: ["leaf"],
        });
      });
    });
  });
});
