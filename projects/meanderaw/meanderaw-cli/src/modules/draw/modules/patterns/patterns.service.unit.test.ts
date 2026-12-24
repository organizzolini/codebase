import { DiscoveryModule } from "@nestjs/core";
import { describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { PATTERN_DEFINITIONS } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicsModule } from "../../../characteristics/characteristics.module";
import { PATTERNS_SLUG } from "../../../tags/modules/tag-definitions/tag-definitions.constants";
import { TagDefinitionsService } from "../../../tags/modules/tag-definitions/tag-definitions.service";
import { TagsService } from "../../../tags/tags.service";

import { PatternsService } from "./patterns.service";

/** The catalog's tags, to check the definitions against. */
async function buildDefinitions(): Promise<TagDefinitionsService> {
  const { instance, module } = await buildTestingModule(TagDefinitionsService, {
    imports: [CharacteristicsModule, CodeModule, DiscoveryModule, MatrixModule],
  });
  await module.init();

  return instance;
}

describe(PatternsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PatternsService, {
      mocks: [TagsService],
    });

    expect(instance).toBeInstanceOf(PatternsService);
  });

  it("defines every pattern tag once, under its name", async () => {
    const definitions = await buildDefinitions();
    const tags = definitions
      .definitions()
      .filter(({ parentSlug }) => parentSlug === PATTERNS_SLUG);

    expect(
      PATTERN_DEFINITIONS.map(
        ({ name, slug }) => `${slug}: ${name}`,
      ).toSorted(),
    ).toStrictEqual(
      tags.map(({ name, slug }) => `${slug}: ${name}`).toSorted(),
    );
  });

  it("filters only by tags that can exist", async () => {
    const definitions = await buildDefinitions();
    const slugs = new Set(definitions.definitions().map(({ slug }) => slug));
    const unknown = PATTERN_DEFINITIONS.flatMap(({ rules }) =>
      rules
        .map(({ tag }) => tag)
        .filter(
          (tag) =>
            !slugs.has(tag) && definitions.valueDefinition(tag) === undefined,
        ),
    );

    expect(unknown).toStrictEqual([]);
  });
});
