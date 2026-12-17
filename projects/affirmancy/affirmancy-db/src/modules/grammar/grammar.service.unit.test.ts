import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../subject/subject.service";

import { GrammarService } from "./grammar.service";

const moduleOptions = { providers: [SubjectService] };

describe(GrammarService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      GrammarService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(GrammarService);
  });

  it("turns a grammar name into a slug", async () => {
    const { instance } = await buildTestingModule(
      GrammarService,
      moduleOptions,
    );

    expect(instance.describeGrammarSlug("Past Tense Plural")).toBe(
      "past-tense-plural",
    );
  });
});
