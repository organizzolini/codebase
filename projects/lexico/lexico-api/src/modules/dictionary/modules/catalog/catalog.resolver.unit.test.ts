import { ConfigService } from "@nestjs/config";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogResolver } from "./catalog.resolver";
import { CatalogService } from "./catalog.service";

describe(CatalogResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogResolver, {
      providers: [
        CatalogService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    expect(instance).toBeInstanceOf(CatalogResolver);
  });

  it("serves the catalog the service builds", () => {
    const service = new CatalogService(new ConfigService({}));

    expect(new CatalogResolver(service).dictionaryCatalog()).toStrictEqual(
      service.catalog(),
    );
  });

  it("adds options to the shared attribute type in the schema", async () => {
    const { module } = await buildTestingModule(CatalogResolver, {
      imports: [GraphQLSchemaBuilderModule],
      providers: [
        CatalogService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    const schema = await module
      .get(GraphQLSchemaFactory)
      .create([CatalogResolver]);

    expect(
      schema.getQueryType()?.getFields()["dictionaryCatalog"],
    ).toBeDefined();
    expect(schema.getType("DictionaryAttribute")?.toConfig()).toHaveProperty(
      ["fields", "options"],
      expect.anything(),
    );
    expect(schema.getType("DictionaryAttribute")?.toConfig()).toHaveProperty(
      ["fields", "strips"],
      expect.anything(),
    );
  });
});
