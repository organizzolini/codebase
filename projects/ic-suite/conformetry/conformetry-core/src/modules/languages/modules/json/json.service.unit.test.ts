import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderingService } from "../../../rendering/rendering.service";
import { ScoringService } from "../scoring/scoring.service";

import { JsonService } from "./json.service";
import { JsonComparisonService } from "./modules/json-comparison/json-comparison.service";

import type { PreparedValidationDocument } from "../../../template-discovery/template-discovery.types";

function createDocument(args: {
  instance: string;
  renderedTemplate: string;
}): PreparedValidationDocument {
  return {
    filename: "tsconfig.json",
    instance: args.instance,
    instanceFilePath: "/project/tsconfig.json",
    renderedTemplate: args.renderedTemplate,
    templateFilePath: "/templates/tsconfig.json",
  };
}

describe(JsonService, () => {
  let service: JsonService;

  beforeAll(async () => {
    const built = await buildTestingModule(JsonService, {
      providers: [RenderingService, JsonComparisonService, ScoringService],
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(JsonService, {
      providers: [RenderingService, JsonComparisonService, ScoringService],
    });

    expect(instance).toBeInstanceOf(JsonService);
  });

  it("claims JSON and JSONC files", () => {
    expect(service.descriptor.fileExtensions).toStrictEqual([
      ".json",
      ".jsonc",
    ]);
    expect(service.descriptor.name).toBe("json");
  });

  it("accepts an instance that is a superset of the template", () => {
    expect(
      service.validateDocument(
        createDocument({
          instance: '{"a": 1, "b": 2}',
          renderedTemplate: '{"a": 1}',
        }),
      ).differences,
    ).toStrictEqual([]);
  });

  it("reports a missing key", () => {
    const { differences } = service.validateDocument(
      createDocument({ instance: "{}", renderedTemplate: '{"a": 1}' }),
    );

    expect(differences).toHaveLength(1);
    expect(differences[0]?.message).toBe('Missing required key "a"');
  });

  it("reads comments, so a commented tsconfig parses", () => {
    expect(
      service.validateDocument(
        createDocument({
          instance: '{\n  // a comment\n  "a": 1\n}',
          renderedTemplate: '{"a": 1}',
        }),
      ).differences,
    ).toStrictEqual([]);
  });

  it("captures a value and an array entry a placeholder value stands in for", () => {
    const value = new RenderingService().createPlaceholderValue();
    const result = service.validateDocument(
      createDocument({
        instance: '{ "name": "@scope/alpha", "tags": ["scope:alpha"] }',
        renderedTemplate: `{ "name": "@scope/${value}", "tags": ["scope:${value}"] }`,
      }),
    );

    expect(result.differences).toStrictEqual([]);
    expect(result.captures).toStrictEqual({ [value]: "alpha" });
  });
});
