import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("coinagerie-core index", () => {
  it("exports the language and vocabulary modules and their services", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "CssModule",
        "CssService",
        "HclModule",
        "HclService",
        "JsonModule",
        "JsonService",
        "LanguagesModule",
        "LanguagesService",
        "PythonModule",
        "PythonService",
        "ShellModule",
        "ShellService",
        "SqlModule",
        "SqlService",
        "TomlModule",
        "TomlService",
        "TypescriptModule",
        "TypescriptService",
        "YamlModule",
        "YamlService",
        "DiscoveryModule",
        "DiscoveryService",
        "FoldingModule",
        "FoldingService",
        "VocabularyModule",
        "VocabularyService",
        "WordsModule",
        "WordsService",
      ].toSorted(),
    );
  });
});
