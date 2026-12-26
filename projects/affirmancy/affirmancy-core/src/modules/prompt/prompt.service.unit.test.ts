import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  EXPECTED_MESSAGES,
  EXPECTED_SEARCH_QUERY,
  FACET_INPUTS,
  GRAMMAR_EXPECTATIONS,
  GRAMMAR_INPUTS,
  SUBJECT,
} from "../../../testing/prompt.fixtures";

import { PromptService } from "./prompt.service";

describe(PromptService, () => {
  let service: PromptService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PromptService));
  });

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
        affirmations: [],
        documentAnalysis: "BRIEF TEXT",
        facets: FACET_INPUTS,
        grammar: GRAMMAR_INPUTS.firstSingular,
        subject: SUBJECT,
      }),
    ).toStrictEqual(EXPECTED_MESSAGES.affirmationsGenerateAffirmations);
  });

  it("lists every assigned facet in order, with the affirmations already written from it", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsGenerateAffirmations({
      affirmations: [
        { facetName: "SECOND FACET", text: "SECOND WRITTEN" },
        { facetName: "ANOTHER FACET", text: "UNRELATED WRITTEN" },
      ],
      documentAnalysis: "BRIEF TEXT",
      facets: [
        {
          imagery: "FIRST IMAGERY",
          lesson: "FIRST LESSON",
          name: "FIRST FACET",
        },
        {
          imagery: "SECOND IMAGERY",
          lesson: "SECOND LESSON",
          name: "SECOND FACET",
        },
        {
          imagery: "THIRD IMAGERY",
          lesson: "THIRD LESSON",
          name: "THIRD FACET",
        },
      ],
      grammar: GRAMMAR_INPUTS.firstSingular,
      subject: SUBJECT,
    });
    const content = user?.content ?? "";

    expect(content).toContain("FIRST IMAGERY");
    expect(content).toContain("SECOND IMAGERY");
    expect(content).toContain("THIRD IMAGERY");
    expect(content).toContain(
      'Lesson: SECOND LESSON\nAlready written from this facet:\n- "SECOND WRITTEN"',
    );
    expect(content).not.toContain("UNRELATED WRITTEN");
    expect(content.match(/Already written from this facet/gu)).toHaveLength(1);
    expect(content.indexOf("FIRST FACET")).toBeGreaterThan(-1);
    expect(content.indexOf("FIRST FACET")).toBeLessThan(
      content.indexOf("SECOND FACET"),
    );
    expect(content.indexOf("SECOND FACET")).toBeLessThan(
      content.indexOf("THIRD FACET"),
    );
  });

  it("asks for a minimum of facets and at most one per affirmation, taken only from the brief", async () => {
    const service = await buildService();
    const [system, user] = service.affirmationsWriteFacets({
      affirmationsWanted: 48,
      documentAnalysis: "BRIEF TEXT",
      minimumFacets: 24,
      subject: SUBJECT,
    });

    expect(user?.content).toContain("List at least 24 and at most 48 facets");
    expect(user?.content).toContain("BRIEF TEXT");
    expect(user?.content).toContain("Never invent");
    expect(system?.content).toContain("never one you add");
  });

  it("lists each affirmation under a short number, with its facet when it has one", async () => {
    const service = await buildService();
    const [system, user] = service.affirmationsJudgeDistinctness({
      affirmations: [
        { facetName: "The leap", text: "I trust the unknown" },
        { text: "I will trust the unknown" },
      ],
      subject: SUBJECT,
    });

    expect(user?.content).toContain(
      "- 1 (facet: The leap): I trust the unknown",
    );
    expect(user?.content).toContain("- 2: I will trust the unknown");
    expect(system?.content).toContain("affirmationLabels");
    expect(system?.content).toContain("keeperLabel");
  });

  it("tells the judge a clash is a paraphrase, not a shared theme or facet", async () => {
    const service = await buildService();
    const [system, user] = service.affirmationsJudgeDistinctness({
      affirmations: [{ text: "I trust the unknown" }],
      subject: SUBJECT,
    });
    const both = `${system?.content}\n${user?.content}`;

    expect(both).toContain("paraphrase");
    expect(both).toContain("nothing lost");
    expect(both).toContain("more than three");
    expect(both).toContain("different facets");
    expect(both).toContain("few or no clashes");
  });

  it("numbers the grammars and the facets from 1 and asks for the answer by number", async () => {
    const service = await buildService();
    const [system, user] = service.affirmationsAssignFacets({
      facets: FACET_INPUTS,
      facetsPerGrammar: 3,
      grammars: [GRAMMAR_INPUTS.second, GRAMMAR_INPUTS.third],
      subject: SUBJECT,
    });

    expect(user?.content).toContain("Grammar 1: ");
    expect(user?.content).toContain("Grammar 2: ");
    expect(user?.content).toContain("Specifiers: ");
    expect(user?.content).toContain(
      "Facet 1: Leap\nImagery: a cliff edge\nLesson: trust the first step",
    );
    expect(user?.content).toContain("Facet 3: Bundle");
    expect(system?.content).toContain("grammarLabel");
    expect(system?.content).toContain("facetLabels");
  });

  it("tells the assigner to give three facets that fit the form and to reuse a facet only far apart", async () => {
    const service = await buildService();
    const [system, user] = service.affirmationsAssignFacets({
      facets: FACET_INPUTS,
      facetsPerGrammar: 3,
      grammars: [GRAMMAR_INPUTS.second],
      subject: SUBJECT,
    });
    const both = `${system?.content}\n${user?.content}`;

    expect(both).toContain("exactly 3 facets");
    expect(both).toContain("reads naturally");
    expect(both).toContain("before any facet is used twice");
    expect(both).toContain("far apart in form");
    expect(both).toContain("paraphrases");
  });

  it("quotes a facet's rejected affirmations with the reasons, under that facet only", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsGenerateAffirmations({
      affirmations: [],
      documentAnalysis: "BRIEF TEXT",
      facets: [
        { imagery: "i1", lesson: "FIRST LESSON", name: "FIRST FACET" },
        { imagery: "i2", lesson: "SECOND LESSON", name: "SECOND FACET" },
      ],
      grammar: GRAMMAR_INPUTS.firstSingular,
      rejected: [
        { facetName: "SECOND FACET", reason: "Too generic", text: "I am well" },
        { facetName: "SWAPPED OUT", reason: "Off topic", text: "I am far" },
      ],
      subject: SUBJECT,
    });
    const content = user?.content ?? "";

    expect(content).toMatch(
      /Lesson: SECOND LESSON\nRejected for this facet.*\n- "I am well": Too generic\n/u,
    );
    expect(content.match(/Rejected for this facet/gu)).toHaveLength(1);
    expect(content).not.toContain("I am far");
  });

  it("quotes every rejected rewrite with its reason in the rewrite prompt", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsRewriteAffirmation({
      affirmations: [],
      assignedFacetName: "FIRST FACET",
      avoid: [],
      documentAnalysis: "BRIEF TEXT",
      facets: [],
      facetUsage: [],
      grammar: GRAMMAR_INPUTS.firstSingular,
      rejected: [
        { facetName: "ANY FACET", reason: "Too generic", text: "I am well" },
      ],
      replacing: "REPLACED WORDING",
      subject: SUBJECT,
    });

    expect(user?.content).toContain('\n- "I am well": Too generic\n');
  });

  it("rewrite prompt carries all facets, facet usage counts and the wording to avoid", async () => {
    const service = await buildService();
    const [, user] = service.affirmationsRewriteAffirmation({
      affirmations: [
        { facetName: "FIRST FACET", text: "CURRENT AFFIRMATION ONE" },
        { facetName: "SECOND FACET", text: "CURRENT AFFIRMATION TWO" },
        { facetName: "SECOND FACET", text: "REPLACED WORDING" },
      ],
      assignedFacetName: "SECOND FACET",
      avoid: ["AVOIDED WORDING"],
      documentAnalysis: "BRIEF TEXT",
      facets: [
        {
          imagery: "FIRST IMAGERY",
          lesson: "FIRST LESSON",
          name: "FIRST FACET",
        },
        {
          imagery: "SECOND IMAGERY",
          lesson: "SECOND LESSON",
          name: "SECOND FACET",
        },
      ],
      facetUsage: [
        { count: 2, facetName: "FIRST FACET" },
        { count: 0, facetName: "SECOND FACET" },
      ],
      grammar: GRAMMAR_INPUTS.firstSingular,
      replacing: "REPLACED WORDING",
      subject: SUBJECT,
    });
    const content = user?.content ?? "";

    expect(content).toContain("FIRST IMAGERY");
    expect(content).toContain("SECOND IMAGERY");
    expect(content).toContain("- FIRST FACET: used 2 times");
    expect(content).toContain(
      'Write from the facet "SECOND FACET".\nAlready written from this facet:\n- "CURRENT AFFIRMATION TWO"\n',
    );
    expect(content).toContain("- SECOND FACET: used 0 times");
    expect(content).toContain("AVOIDED WORDING");
    expect(content).toContain("CURRENT AFFIRMATION ONE");
    expect(content).toContain('"REPLACED WORDING"');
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
          typeName: service.describeSubjectType(subjectType),
        },
      });

      expect(service.describeSubjectType(subjectType)).toBe(typeName);
      expect(generation?.content).toContain(`"Example" (${typeNamePlural})`);
    },
  );

  describe("renderTemplate", () => {
    it("fills every placeholder, repeats included", () => {
      expect(
        service.renderTemplate('"{name}" is {name}, {kind}', {
          kind: "a card",
          name: "Fool",
        }),
      ).toBe('"Fool" is Fool, a card');
    });

    it("leaves braces that are not placeholders and does not read values as placeholders", () => {
      expect(
        service.renderTemplate('{"valid": true} {text}', { text: "{name}" }),
      ).toBe('{"valid": true} {name}');
    });

    it("throws on a placeholder with no value", () => {
      expect(() =>
        service.renderTemplate("{name} {missing}", { name: "Fool" }),
      ).toThrow("The prompt template has no value for {missing}");
    });
  });

  describe("describeGrammar", () => {
    it("names the grammar and joins its examples", () => {
      expect(
        service.describeGrammar(GRAMMAR_INPUTS.firstSingular),
      ).toStrictEqual(GRAMMAR_EXPECTATIONS.firstSingular);
    });

    it("describes a first person plural subject as we", () => {
      expect(service.describeGrammar(GRAMMAR_INPUTS.firstPlural)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.firstPlural,
      );
      expect(
        service.describeGrammar(GRAMMAR_INPUTS.firstPlural)
          .specifierDescriptions,
      ).toContain("- Subject is 'we' (first person plural).");
    });

    it("uses the person's own note for any other person", () => {
      expect(service.describeGrammar(GRAMMAR_INPUTS.third)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.third,
      );
      expect(service.describeGrammar(GRAMMAR_INPUTS.second)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.second,
      );
    });

    it("falls back to the person's note when the number is unset", () => {
      expect(
        service.describeGrammar(GRAMMAR_INPUTS.firstWithoutNumber),
      ).toStrictEqual(GRAMMAR_EXPECTATIONS.firstWithoutNumber);
    });

    it("omits axes the grammar leaves to the model", () => {
      expect(
        service.describeGrammar(GRAMMAR_INPUTS.unspecifiedPerson),
      ).toStrictEqual(GRAMMAR_EXPECTATIONS.unspecifiedPerson);
    });

    it("treats an axis left out of the input as unset", () => {
      expect(
        service.describeGrammar({
          emoji: "⭐",
          examples: ["I am {adjective}..."],
          mood: { name: "Indicative", note: "Say it plainly." },
          name: "Indicative",
          note: "A grammar.",
        }),
      ).toStrictEqual({
        examples: "I am {adjective}...",
        name: "⭐ Indicative",
        specifierDescriptions: "- Say it plainly.",
        specifiers: ["INDICATIVE"],
      });
    });

    it("skips a value with an empty note and joins the words of a specifier with underscores", () => {
      expect(
        service.describeGrammar({
          emoji: "⭐",
          examples: [],
          form: { name: "Non Finite", note: "" },
          mood: { name: "Indicative", note: "Say it plainly." },
          name: "Indicative Non Finite",
          note: "A grammar.",
        }),
      ).toStrictEqual({
        examples: "",
        name: "⭐ Indicative Non Finite",
        specifierDescriptions: "- Say it plainly.",
        specifiers: ["NON_FINITE", "INDICATIVE"],
      });
    });
  });
});
