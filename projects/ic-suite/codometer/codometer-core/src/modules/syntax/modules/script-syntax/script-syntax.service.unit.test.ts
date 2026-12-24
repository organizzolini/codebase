import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScriptSyntaxError } from "./script-syntax.constants";
import { ScriptSyntaxService } from "./script-syntax.service";

describe(ScriptSyntaxService, () => {
  let service: ScriptSyntaxService;

  /** What a call that throws says. */
  function getMessage(call: () => unknown): string {
    try {
      call();
    } catch (error) {
      return String(error).replace("ScriptSyntaxError: ", "");
    }

    return "";
  }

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

  it.each(["a.js", "a.jsx"])(
    "reads %s as CommonJS when it is not a module",
    (filePath) => {
      const source = "if (!x) return;\nmodule.exports = <a />;";

      expect(service.parse(filePath, source).body).toHaveLength(2);
    },
  );

  it("reports the module's error when a script fails both ways", () => {
    const parse = (): unknown => service.parse("a.js", "return;\nb(;\n");
    const asModule = (): unknown => service.parse("a.mjs", "return;\nb(;\n");

    expect(parse).toThrow(ScriptSyntaxError);
    expect(parse).toThrow(getMessage(asModule));
  });

  it("names the line of the first error", () => {
    const parse = (): unknown => service.parse("a.ts", "a();\n\nb(;\n");

    expect(parse).toThrow(ScriptSyntaxError);
    expect(parse).toThrow(/ on line 3$/);
  });
});
