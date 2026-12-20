import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EMPTY_HCL_RESULT } from "./modules/hcl/hcl.constants";
import { HclService } from "./modules/hcl/hcl.service";
import { EMPTY_SHELL_RESULT } from "./modules/shell/shell.constants";
import { ShellService } from "./modules/shell/shell.service";
import { EMPTY_SQL_RESULT } from "./modules/sql/sql.constants";
import { SqlService } from "./modules/sql/sql.service";
import { EMPTY_TOML_RESULT } from "./modules/toml/toml.constants";
import { TomlService } from "./modules/toml/toml.service";
import { PatternLanguagesService } from "./pattern-languages.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const DEPENDENCIES = {
  mocks: [HclService, ShellService, SqlService, TomlService],
} satisfies TestingModuleOptions;

describe(PatternLanguagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PatternLanguagesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(PatternLanguagesService);
  });

  it("routes each pattern-scanned language's files to its own analyzer", async () => {
    const { instance, mock } = await buildTestingModule(
      PatternLanguagesService,
      DEPENDENCIES,
    );

    mock(HclService).analyze.mockReturnValue(EMPTY_HCL_RESULT);
    mock(ShellService).analyze.mockReturnValue(EMPTY_SHELL_RESULT);
    mock(SqlService).analyze.mockReturnValue(EMPTY_SQL_RESULT);
    mock(TomlService).analyze.mockReturnValue(EMPTY_TOML_RESULT);

    const results = instance.analyze({
      discoveredFiles: {
        hclFiles: ["infrastructure/main.tf"],
        shellFiles: ["scripts/setup.sh"],
        sqlFiles: ["data/schema.sql"],
        tomlFiles: ["pyproject.toml"],
      },
      workingDirectory: "/repo",
    });

    expect(mock(HclService).analyze).toHaveBeenCalledWith({
      hclFiles: ["infrastructure/main.tf"],
      workingDirectory: "/repo",
    });
    expect(mock(ShellService).analyze).toHaveBeenCalledWith({
      shellFiles: ["scripts/setup.sh"],
      workingDirectory: "/repo",
    });
    expect(mock(SqlService).analyze).toHaveBeenCalledWith({
      sqlFiles: ["data/schema.sql"],
      workingDirectory: "/repo",
    });
    expect(mock(TomlService).analyze).toHaveBeenCalledWith({
      tomlFiles: ["pyproject.toml"],
      workingDirectory: "/repo",
    });
    expect(results).toStrictEqual({
      hcl: EMPTY_HCL_RESULT,
      shell: EMPTY_SHELL_RESULT,
      sql: EMPTY_SQL_RESULT,
      toml: EMPTY_TOML_RESULT,
    });
  });
});
