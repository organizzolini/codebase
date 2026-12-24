import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { UnknownAttributeError } from "./attribute-catalog.constants";
import { AttributeCatalogService } from "./attribute-catalog.service";
import { AttributeDefinitionsService } from "./modules/attribute-definitions/attribute-definitions.service";

import type { EntityManager } from "typeorm";

describe(AttributeCatalogService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AttributeCatalogService, {
      mocks: [AttributeDefinitionsService],
    });

    expect(instance).toBeInstanceOf(AttributeCatalogService);
  });

  it("links a meander's rows, columns and attributes", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AttributeCatalogService,
      {
        mocks: [AttributeDefinitionsService],
      },
    );
    mock(AttributeDefinitionsService).linkSlug.mockImplementation(
      (key, value) =>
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

    const { instance, mock } = await buildTestingModule(
      AttributeCatalogService,
      {
        mocks: [AttributeDefinitionsService],
      },
    );
    mock(AttributeDefinitionsService).valueDefinition.mockReturnValue(
      undefined,
    );
    // Never reached: every slug is checked before anything is written.
    const manager = createMock<EntityManager>();

    await expect(
      instance.addValues(manager, new Map(), ["closed-loop"]),
    ).rejects.toThrow(UnknownAttributeError);
  });

  it("looks a slug's attribute id up, and refuses a slug with none", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AttributeCatalogService, {
      mocks: [AttributeDefinitionsService],
    });
    const ids = new Map([["rows", "3"]]);

    expect(instance.attributeId(ids, "rows")).toBe("3");
    expect(() => instance.attributeId(ids, "gone")).toThrow(
      UnknownAttributeError,
    );
  });
});
