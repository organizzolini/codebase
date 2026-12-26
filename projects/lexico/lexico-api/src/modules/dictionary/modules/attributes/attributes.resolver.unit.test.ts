import { ConfigService } from "@nestjs/config";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryErrorsService } from "../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

const PROVIDERS = [
  AttributesService,
  DictionaryErrorsService,
  { provide: ConfigService, useValue: new ConfigService({}) },
];

describe(AttributesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesResolver, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(AttributesResolver);
  });

  it("serves the attributes the service builds", () => {
    const service = new AttributesService(
      new ConfigService({}),
      new DictionaryErrorsService(),
    );

    expect(new AttributesResolver(service).attributes()).toStrictEqual(
      service.findAll(),
    );
  });

  it("adds the search operator to the shared attribute type", async () => {
    const { module } = await buildTestingModule(AttributesResolver, {
      imports: [GraphQLSchemaBuilderModule],
      providers: PROVIDERS,
    });

    const schema = await module
      .get(GraphQLSchemaFactory)
      .create([AttributesResolver]);

    expect(schema.getQueryType()?.getFields()["attributes"]).toBeDefined();
    for (const field of ["searchOperator", "valueType", "strips"]) {
      expect(schema.getType("DictionaryAttribute")?.toConfig()).toHaveProperty(
        ["fields", field],
        expect.anything(),
      );
    }
  });
});
