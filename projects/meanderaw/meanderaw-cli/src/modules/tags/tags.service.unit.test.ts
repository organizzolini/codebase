import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagDefinitionsService } from "./modules/tag-definitions/tag-definitions.service";
import { UnknownTagError } from "./tags.constants";
import { TagsService } from "./tags.service";

import type { EntityManager } from "typeorm";

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagsService, {
      mocks: [TagDefinitionsService],
    });

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("links a meander's rows, columns and attributes", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(TagsService, {
      mocks: [TagDefinitionsService],
    });
    mock(TagDefinitionsService).linkSlug.mockImplementation((key, value) =>
      key === "isCross" ? undefined : `${key}-${String(value)}`,
    );

    expect(
      instance.toSlugs({
        attributes: { dotCount: 2, isClosedLoop: true, isCross: true },
        columns: 3,
        rows: 4,
      }),
    ).toStrictEqual(["columns-3", "rows-4", "dotCount-2", "isClosedLoop-true"]);
  });

  it("refuses to add a slug that is neither held nor a value", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(TagsService, {
      mocks: [TagDefinitionsService],
    });
    mock(TagDefinitionsService).valueDefinition.mockReturnValue(undefined);
    // Never reached: every slug is checked before anything is written.
    const manager = createMock<EntityManager>();

    await expect(
      instance.addValues(manager, new Map(), ["closed-loop"]),
    ).rejects.toThrow(UnknownTagError);
  });

  it("looks a slug's tag id up, and refuses a slug with none", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagsService, {
      mocks: [TagDefinitionsService],
    });
    const ids = new Map([["rows", 3]]);

    expect(instance.id(ids, "rows")).toBe(3);
    expect(() => instance.id(ids, "gone")).toThrow(UnknownTagError);
  });

  it("rebuilds the tag trees on the caller's connection", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagsService, {
      mocks: [TagDefinitionsService],
    });
    const manager = createMock<EntityManager>();

    await instance.refreshTrees(manager);

    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining("tag_trees"),
    );
  });
});
