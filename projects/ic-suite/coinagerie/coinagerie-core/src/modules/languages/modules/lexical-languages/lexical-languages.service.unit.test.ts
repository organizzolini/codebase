import "reflect-metadata";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexicalLanguagesService } from "./lexical-languages.service";
import { CssModule } from "./modules/css/css.module";
import { HclModule } from "./modules/hcl/hcl.module";
import { JsonModule } from "./modules/json/json.module";
import { PythonModule } from "./modules/python/python.module";
import { ShellModule } from "./modules/shell/shell.module";
import { SqlModule } from "./modules/sql/sql.module";
import { TomlModule } from "./modules/toml/toml.module";

const IMPORTS = [
  CssModule,
  HclModule,
  JsonModule,
  PythonModule,
  ShellModule,
  SqlModule,
  TomlModule,
];

describe(LexicalLanguagesService, () => {
  let service: LexicalLanguagesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LexicalLanguagesService, {
      imports: IMPORTS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexicalLanguagesService, {
      imports: IMPORTS,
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

  describe("lexicalLanguagesService when its dependencies are not yet defined", () => {
    const DEPENDENCIES = [
      ["./modules/css/css.service", "CssService"],
      ["./modules/hcl/hcl.service", "HclService"],
      ["./modules/json/json.service", "JsonService"],
      ["./modules/python/python.service", "PythonService"],
      ["./modules/shell/shell.service", "ShellService"],
      ["./modules/sql/sql.service", "SqlService"],
      ["./modules/toml/toml.service", "TomlService"],
    ] as const;

    afterEach(() => {
      for (const [modulePath] of DEPENDENCIES) {
        vi.doUnmock(modulePath);
      }

      vi.resetModules();
    });

    it("records Object as each injection type, as a circular import would", async () => {
      vi.resetModules();

      for (const [modulePath, exportName] of DEPENDENCIES) {
        vi.doMock(modulePath, () => ({ [exportName]: undefined }));
      }

      const { LexicalLanguagesService: Reloaded } =
        await import("./lexical-languages.service");

      expect(Reflect.getMetadata("design:paramtypes", Reloaded)).toStrictEqual(
        DEPENDENCIES.map(() => Object),
      );
    });
  });
});
