import "reflect-metadata";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexicalLanguagesService } from "./lexical-languages.service";
import { ScannerModule } from "./modules/scanner/scanner.module";

describe(LexicalLanguagesService, () => {
  let service: LexicalLanguagesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LexicalLanguagesService, {
      imports: [ScannerModule],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexicalLanguagesService, {
      imports: [ScannerModule],
    });

    expect(instance).toBeInstanceOf(LexicalLanguagesService);
  });

  it.each([
    [".py", "script.py", "value = 1  # hidden", "value"],
    [".pyi", "stubs.pyi", "value = 1  # hidden", "value"],
    [".sql", "query.sql", "SELECT 1 -- hidden\nFROM tableName", "FROM"],
    [".sh", "run.sh", "# hidden\nrunName", "runName"],
    [".bash", "run.bash", "# hidden\nrunName", "runName"],
    [".zsh", "run.zsh", "# hidden\nrunName", "runName"],
    [".ksh", "run.ksh", "# hidden\nrunName", "runName"],
    [".css", "style.css", "/* hidden */ .cardName {}", "cardName"],
    [".tf", "main.tf", "# hidden\nregionName = 1", "regionName"],
    [".tfvars", "vars.tfvars", "# hidden\nregionName = 1", "regionName"],
    [".hcl", "config.hcl", "# hidden\nregionName = 1", "regionName"],
    [".json", "package.json", '{"hidden": "x", "keyName": 1}', "keyName"],
    [".jsonc", "tsconfig.jsonc", '// hidden\n{"keyName": 1}', "keyName"],
    [".toml", "pyproject.toml", "# hidden\nprojectName = 1", "projectName"],
  ])(
    "dispatches %s to its lexical tokenizer",
    (extension, filePath, source, expected) => {
      expect(service.tokenizerFor(extension)?.(source, filePath)).toContain(
        expected,
      );
    },
  );

  it.each([".ts", ".yaml", ".md", ""])(
    "returns undefined for non-lexical extension %s",
    (extension) => {
      expect(service.tokenizerFor(extension)).toBeUndefined();
    },
  );

  it("declares an Object dependency when the scanner is not loaded yet", async () => {
    // An import cycle can leave the scanner undefined while this class is
    // decorated, and the decorator metadata then falls back to Object.
    vi.resetModules();
    vi.doMock("./modules/scanner/scanner.service", () => ({
      ScannerService: undefined,
    }));

    const { LexicalLanguagesService: Reloaded } =
      await import("./lexical-languages.service");

    expect(Reflect.getMetadata("design:paramtypes", Reloaded)).toStrictEqual([
      Object,
    ]);

    vi.doUnmock("./modules/scanner/scanner.service");
    vi.resetModules();
  });
});
