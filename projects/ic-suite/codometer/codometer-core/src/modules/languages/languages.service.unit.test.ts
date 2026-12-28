import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CommentsService } from "../comments/comments.service";
import { LanguageCommentsService } from "../comments/language-comments.service";
import { BlockCommentsService } from "../comments/modules/block-comments/block-comments.service";
import { CssCommentsService } from "../comments/modules/css-comments/css-comments.service";
import { HashCommentsService } from "../comments/modules/hash-comments/hash-comments.service";
import { HclCommentsService } from "../comments/modules/hcl-comments/hcl-comments.service";
import { SqlCommentsService } from "../comments/modules/sql-comments/sql-comments.service";
import { TypescriptCommentsService } from "../comments/modules/typescript-comments/typescript-comments.service";
import { YamlCommentsService } from "../comments/modules/yaml-comments/yaml-comments.service";

import { LanguagesService } from "./languages.service";
import { CssService } from "./modules/css/css.service";
import { JsonService } from "./modules/json/json.service";
import { JupyterService } from "./modules/jupyter/jupyter.service";
import { MarkdownService } from "./modules/markdown/markdown.service";
import { HclService } from "./modules/pattern-languages/modules/hcl/hcl.service";
import { ShellService } from "./modules/pattern-languages/modules/shell/shell.service";
import { SqlService } from "./modules/pattern-languages/modules/sql/sql.service";
import { TomlService } from "./modules/pattern-languages/modules/toml/toml.service";
import { PatternLanguagesService } from "./modules/pattern-languages/pattern-languages.service";
import { PythonService } from "./modules/python/python.service";
import { TypescriptService } from "./modules/typescript/typescript.service";
import { YamlService } from "./modules/yaml/yaml.service";

import type { CommentCounter } from "../comments/comments.types";
import type { DiscoveredLanguageFiles } from "./languages.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { ResolvedCodometerConfiguration } from "@codometer/input";

const configuration = createMock<ResolvedCodometerConfiguration>({
  python: { command: "uv run python" },
});
const declarationCounter: CommentCounter = {
  budget: {
    maximumCharacters: undefined,
    maximumLines: 6,
    maximumWords: undefined,
    severity: "fail",
  },
  kind: "class",
  label: "class-docs",
  language: undefined,
};
const plainCounter: CommentCounter = {
  budget: {
    maximumCharacters: undefined,
    maximumLines: 4,
    maximumWords: undefined,
    severity: "fail",
  },
  kind: undefined,
  label: "yaml-comments",
  language: "yaml",
};
const commentCounters: CommentCounter[] = [declarationCounter, plainCounter];

const discoveredFiles: DiscoveredLanguageFiles = {
  cssFiles: ["src/styles.css"],
  hclFiles: ["infrastructure/main.tf"],
  jsonFiles: ["package.json"],
  markdownFiles: ["README.md"],
  notebookFiles: ["notebooks/explore.ipynb"],
  pyFiles: ["scripts/check.py"],
  shellFiles: ["scripts/setup.sh"],
  sourceFiles: ["src/app.ts"],
  sqlFiles: ["data/schema.sql"],
  tomlFiles: ["pyproject.toml"],
  yamlFiles: [".github/workflows/ci.yml"],
};

/** What the LanguagesService is built with. */
const DEPENDENCIES = {
  mocks: [
    CssService,
    HclService,
    JsonService,
    JupyterService,
    MarkdownService,
    PythonService,
    ShellService,
    SqlService,
    TomlService,
    TypescriptService,
    YamlService,
  ],
  providers: [
    CommentsService,
    BlockCommentsService,
    CssCommentsService,
    HashCommentsService,
    HclCommentsService,
    LanguageCommentsService,
    PatternLanguagesService,
    SqlCommentsService,
    TypescriptCommentsService,
    YamlCommentsService,
  ],
} satisfies TestingModuleOptions;

describe(LanguagesService, () => {
  let service: LanguagesService;
  let cssService: CssService;
  let jupyterService: JupyterService;
  let pythonService: PythonService;
  let yamlService: YamlService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      LanguagesService,
      DEPENDENCIES,
    );

    service = instance;
    cssService = await module.resolve(CssService);
    jupyterService = await module.resolve(JupyterService);
    pythonService = await module.resolve(PythonService);
    yamlService = await module.resolve(YamlService);
  });

  beforeEach(() => {
    service.analyze({
      commentCounters,
      configuration,
      discoveredFiles,
      symbolCounters: [],
      workingDirectory: "/repo",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LanguagesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(LanguagesService);
  });

  it("gives each analyzer only the files of its own language", () => {
    expect(cssService.analyze).toHaveBeenCalledWith({
      cssFiles: ["src/styles.css"],
      workingDirectory: "/repo",
    });
    expect(yamlService.analyze).toHaveBeenCalledWith({
      workingDirectory: "/repo",
      yamlFiles: [".github/workflows/ci.yml"],
    });
  });

  it("passes the configured interpreter to both Python readers", () => {
    // The notebook analyzer runs the same interpreter over its code cells.
    expect(pythonService.analyze).toHaveBeenCalledWith({
      command: "uv run python",
      pythonFiles: ["scripts/check.py"],
      workingDirectory: "/repo",
    });
    expect(jupyterService.analyze).toHaveBeenCalledWith({
      notebookFiles: ["notebooks/explore.ipynb"],
      pythonCommand: "uv run python",
      workingDirectory: "/repo",
    });
  });

  it("hands every counter to both the comment readers and typescript", async () => {
    const { instance: isolatedService, mock } = await buildTestingModule(
      LanguagesService,
      {
        mocks: [
          ...DEPENDENCIES.mocks,
          LanguageCommentsService,
          PatternLanguagesService,
        ],
      },
    );

    isolatedService.analyze({
      commentCounters,
      configuration,
      discoveredFiles,
      symbolCounters: [],
      workingDirectory: "/repo",
    });

    expect(mock(TypescriptService).analyze).toHaveBeenCalledWith(
      expect.objectContaining({ commentCounters }),
    );
    expect(mock(LanguageCommentsService).measure).toHaveBeenCalledWith(
      expect.objectContaining({ counters: commentCounters }),
    );
  });

  it("reports one entry per language", () => {
    const results = service.analyze({
      commentCounters,
      configuration,
      discoveredFiles,
      symbolCounters: [],
      workingDirectory: "/repo",
    });

    expect(Object.keys(results).toSorted()).toStrictEqual([
      "commentCounts",
      "css",
      "hcl",
      "json",
      "jupyter",
      "markdown",
      "python",
      "shell",
      "sql",
      "toml",
      "typescript",
      "yaml",
    ]);
  });
});
