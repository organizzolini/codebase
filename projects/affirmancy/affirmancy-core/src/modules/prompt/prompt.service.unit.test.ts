import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  EXPECTED_MESSAGES,
  EXPECTED_SEARCH_QUERY,
  GRAMMAR_INPUTS,
  SUBJECT,
} from "../../../testing/prompt.fixtures";

import { PromptService } from "./prompt.service";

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

  it("renders the semantic document prompt over search results", async () => {
    const service = await buildService();

    expect(
      service.semanticGenerateDocumentFromSources({
        sources: "SOURCES TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.semanticGenerateDocumentFromSources);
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

  it("renders the semantic source analysis prompt", async () => {
    const service = await buildService();

    expect(
      service.semanticAnalyzeSources({
        sources: "SOURCES TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.semanticAnalyzeSources);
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

  it("renders the semantic document prompt over a research brief", async () => {
    const service = await buildService();

    expect(
      service.semanticGenerateDocument({
        sourceAnalysis: "ANALYSIS TEXT",
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.semanticGenerateDocument);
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

  it("pluralizes the category name", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsAnalyzeDocument({
      document: "DOCUMENT TEXT",
      subject: { category: { name: "Astrology Sign" }, name: "Aries" },
    });

    expect(user?.content).toContain("Astrology Sign");

    const [, generation] = service.affirmationsGenerateDocument({
      sourceAnalysis: "ANALYSIS TEXT",
      subject: { category: { name: "Astrology Sign" }, name: "Aries" },
    });

    expect(generation?.content).toContain('"Aries" (Astrology Signs)');
  });
});
