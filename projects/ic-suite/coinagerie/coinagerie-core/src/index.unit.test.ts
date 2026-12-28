import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("coinagerie-core index", () => {
  it("exports the language, vocabulary, and run modules and their services", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "COLLECT_FORMATS",
        "LanguagesModule",
        "LanguagesService",
        "RunModule",
        "RunService",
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
