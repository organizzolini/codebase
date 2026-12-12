import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  EXPECTED_MESSAGES,
  EXPECTED_SEARCH_QUERY,
  GRAMMAR_INPUTS,
  SUBJECT,
} from "../../../testing/prompt.fixtures";

import { PromptService } from "./prompt.service";
import { describeSubjectType } from "./prompt.utilities";

describe(PromptService, () => {
  async function buildService(): Promise<PromptService> {
    const { instance } = await buildTestingModule(PromptService);

    return instance;
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PromptService);

    expect(instance).toBeInstanceOf(PromptService);
  });

  it("renders the search query", async () => {
    const service = await buildService();

    expect(service.searchSourcesQuery(SUBJECT)).toBe(EXPECTED_SEARCH_QUERY);
    expect(EXPECTED_SEARCH_QUERY).toBe(
      '"The Fool" Tarot Card meaning interpretation significance symbolism themes',
    );
  });

  it("renders the affirmations document prompt over search results", async () => {
    const service = await buildService();

    expect(
      service.affirmationsGenerateDocumentFromSources({
        sources: "SOURCES TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsGenerateDocumentFromSources);
  });

  it("renders the affirmations source analysis prompt", async () => {
    const service = await buildService();

    expect(
      service.affirmationsAnalyzeSources({
        sources: "SOURCES TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsAnalyzeSources);
  });

  it("renders the affirmations document prompt over a research brief", async () => {
    const service = await buildService();

    expect(
      service.affirmationsGenerateDocument({
        sourceAnalysis: "ANALYSIS TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsGenerateDocument);
  });

  it("renders the document analysis prompt", async () => {
    const service = await buildService();

    expect(
      service.affirmationsAnalyzeDocument({
        document: "DOCUMENT TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsAnalyzeDocument);
  });

  it("renders the affirmation generation prompt from a grammar", async () => {
    const service = await buildService();

    expect(
      service.affirmationsGenerateAffirmations({
        documentAnalysis: "BRIEF TEXT",
        grammar: GRAMMAR_INPUTS.firstSingular,
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsGenerateAffirmations);
  });

  it("asks for at least as many facets as lines wanted", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsPlanFacets({
      documentAnalysis: "BRIEF TEXT",
      linesWanted: 48,
      subject: SUBJECT,
    });

    expect(user?.content).toContain("List at least 48 facets");
    expect(user?.content).toContain("BRIEF TEXT");
  });

  it("renders the grammar validation prompt with the affirmation's braces left alone", async () => {
    const service = await buildService();

    expect(
      service.affirmationsValidateAffirmation({
        affirmationText: "I am free {adjective}",
        grammar: GRAMMAR_INPUTS.firstSingular,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsValidateAffirmation);
  });

  it("renders the subject validation prompt", async () => {
    const service = await buildService();

    expect(
      service.affirmationsValidateAffirmationSubject({
        affirmationText: "I am free {adjective}",
        document: "DOCUMENT TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsValidateAffirmationSubject);
  });

  it("pluralizes the type name", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsAnalyzeDocument({
      document: "DOCUMENT TEXT",
      subject: { name: "Aries", typeName: "Astrology Sign" },
    });

    expect(user?.content).toContain("Astrology Sign");

    const [, generation] = service.affirmationsGenerateDocument({
      sourceAnalysis: "ANALYSIS TEXT",
      subject: { name: "Aries", typeName: "Astrology Sign" },
    });

    expect(generation?.content).toContain('"Aries" (Astrology Signs)');
  });

  it.each([
    ["pitch", "Pitch", "Pitches"],
    ["hexachord", "Hexachord", "Hexachords"],
    [
      "guidonian-hand-position",
      "Guidonian Hand Position",
      "Guidonian Hand Positions",
    ],
    ["astrology-decan", "Astrology Decan", "Astrology Decans"],
    ["astrology-sign-decan", "Astrology Sign Decan", "Astrology Sign Decans"],
  ])(
    "names the %s type %s and pluralizes it as %s",
    async (subjectType, typeName, typeNamePlural) => {
      const service = await buildService();
      const [, generation] = service.affirmationsGenerateDocument({
        sourceAnalysis: "ANALYSIS TEXT",
        subject: {
          name: "Example",
          typeName: describeSubjectType(subjectType),
        },
      });

      expect(describeSubjectType(subjectType)).toBe(typeName);
      expect(generation?.content).toContain(`"Example" (${typeNamePlural})`);
    },
  );
});
