import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScriptSyntaxError } from "./script-syntax.constants";
import { ScriptSyntaxService } from "./script-syntax.service";

describe(ScriptSyntaxService, () => {
  let service: ScriptSyntaxService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ScriptSyntaxService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScriptSyntaxService);

    expect(instance).toBeInstanceOf(ScriptSyntaxService);
  });

  it("parses a source into its program", () => {
    expect(service.parse("a.ts", "class B {}").body).toMatchObject([
      { type: "ClassDeclaration" },
    ]);
  });

  it("names the line of the first error", () => {
    const parse = (): unknown => service.parse("a.ts", "a();\n\nb(;\n");

    expect(parse).toThrow(ScriptSyntaxError);
    expect(parse).toThrow(/ on line 3$/);
  });
});
