import { Injectable } from "@nestjs/common";
import pluralize from "pluralize";

import {
  FIRST_PERSON_PLURAL_RULE,
  FIRST_PERSON_SINGULAR_RULE,
  GRAMMAR_RULE_ORDER,
  GRAMMAR_SPECIFIER_ORDER,
  PLACEHOLDER,
  PROMPT_TEMPLATES,
  SEARCH_SOURCES_QUERY_TEMPLATE,
} from "./prompt.constants";

import type {
  Facet,
  GrammarDescription,
  PromptAssignFacetsInput,
  PromptDocumentInput,
  PromptGenerateAffirmationsInput,
  PromptGrammar,
  PromptJudgeDistinctnessInput,
  PromptMessage,
  PromptRejectedAffirmation,
  PromptRewriteAffirmationInput,
  PromptSourceAnalysisInput,
  PromptSourcesInput,
  PromptSubject,
  PromptTaggedAffirmation,
  PromptTemplate,
  PromptValidateGrammarInput,
  PromptValidateSubjectInput,
  PromptWriteFacetsInput,
} from "./prompt.types";

/**
 * Renders every prompt as chat messages, word for word as the Python project
 * wrote them. Each method is pure: the same inputs give the same messages.
 */
@Injectable()
export class PromptService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Lists each facet with its number, imagery, lesson and any affirmations written from it or rejected for it, in order. */
  private describeFacets(
    facets: readonly Facet[],
    affirmations: readonly PromptTaggedAffirmation[] = [],
    rejected: readonly PromptRejectedAffirmation[] = [],
  ): string {
    return facets
      .map(
        (facet, index) =>
          `Facet ${index + 1}: ${facet.name}\nImagery: ${facet.imagery}\nLesson: ${facet.lesson}${this.describeWritten(facet.name, affirmations)}${this.describeRejected(rejected.filter(({ facetName }) => facetName === facet.name))}`,
      )
      .join("\n\n");
  }

  /** Quotes the rejected affirmations with their reasons, or nothing when there are none. */
  private describeRejected(
    rejected: readonly PromptRejectedAffirmation[],
  ): string {
    return rejected.length === 0
      ? ""
      : `\nRejected for this facet. Write something clearly different that avoids each problem, not a rewording:${rejected.map(({ reason, text }) => `\n- "${text}": ${reason}`).join("")}`;
  }

  /** Quotes the affirmations already written from a facet, or nothing when there are none. */
  private describeWritten(
    name: string,
    affirmations: readonly PromptTaggedAffirmation[],
  ): string {
    const written = affirmations
      .filter(({ facetName }) => facetName === name)
      .map(({ text }) => `\n- "${text}"`);

    return written.length === 0
      ? ""
      : `\nAlready written from this facet:${written.join("")}`;
  }

  /** Names the facet to rewrite from, with what the other affirmations already say about it and the rewrites rejected so far. */
  private facetDirection({
    affirmations,
    assignedFacetName,
    rejected = [],
    replacing,
  }: PromptRewriteAffirmationInput): string {
    const problems = this.describeRejected(rejected);

    if (assignedFacetName === undefined) {
      return `Write from a facet used least so far.${problems}`;
    }

    const written = this.describeWritten(
      assignedFacetName,
      affirmations.filter(({ text }) => text !== replacing),
    );

    const contrast =
      written === ""
        ? ""
        : `${written}\nSay something they do not: another side of that image or lesson.`;

    return `Write from the facet "${assignedFacetName}".${contrast}${problems}`;
  }

  /** The rules a grammar sets, then its person's: the Python `specifier_descriptions`. */
  private grammarRules(grammar: PromptGrammar): string[] {
    return [
      ...GRAMMAR_RULE_ORDER.map((axis) => grammar[axis]?.note),
      this.personRule(grammar),
    ].filter((rule): rule is string => rule !== undefined && rule !== "");
  }

  /** The placeholders a grammar fills, as the Python prompts named them. */
  private grammarValues(grammar: PromptGrammar): Record<string, string> {
    const description = this.describeGrammar(grammar);

    return {
      grammarDescription: grammar.note,
      grammarEmoji: grammar.emoji,
      grammarExamples: description.examples,
      grammarName: description.name,
      grammarSpecifierDescriptions: description.specifierDescriptions,
      grammarSpecifiers: description.specifiers.join(", "),
    };
  }

  /** Renders one prompt's system and user text into messages. */
  private messages(
    template: PromptTemplate,
    values: Readonly<Record<string, string>>,
  ): PromptMessage[] {
    return [
      { content: this.renderTemplate(template.system, values), role: "system" },
      { content: this.renderTemplate(template.user, values), role: "user" },
    ];
  }

  /** The rule a subject's person and number add, if any. */
  private personRule(grammar: PromptGrammar): string | undefined {
    const person = grammar.person?.name;
    const number = grammar.number?.name;

    if (person === "First" && number === "Singular") {
      return FIRST_PERSON_SINGULAR_RULE;
    }

    if (person === "First" && number === "Plural") {
      return FIRST_PERSON_PLURAL_RULE;
    }

    return grammar.person?.note;
  }

  /** The placeholders a subject fills; the plural is what `inflect` gave. */
  private subjectValues(subject: PromptSubject): Record<string, string> {
    return {
      subjectName: subject.name,
      typeName: subject.typeName,
      typeNamePlural: pluralize(subject.typeName),
    };
  }

  /** The upper snake case specifier the prompts quote for a display name: `Non Finite` becomes `NON_FINITE`. */
  private toSpecifier(name: string): string {
    return name.toUpperCase().replaceAll(" ", "_");
  }

  // 🌎 Public Methods

  /** Analyzes a reference document into the brief affirmations are written from. */
  affirmationsAnalyzeDocument(input: PromptDocumentInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsAnalyzeDocument, {
      ...this.subjectValues(input.subject),
      document: input.document,
    });
  }

  /** Analyzes search results into a research brief. */
  affirmationsAnalyzeSources(input: PromptSourcesInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsAnalyzeSources, {
      ...this.subjectValues(input.subject),
      sources: input.sources,
    });
  }

  /** Asks which facets each numbered grammar should get, matched by fit and spread by form. */
  affirmationsAssignFacets(input: PromptAssignFacetsInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsAssignFacets, {
      ...this.subjectValues(input.subject),
      facets: this.describeFacets(input.facets),
      facetsPerGrammar: String(input.facetsPerGrammar),
      grammars: input.grammars
        .map((grammar, index) => {
          const { name, specifiers } = this.describeGrammar(grammar);

          return `Grammar ${index + 1}: ${name}\nSpecifiers: ${specifiers.join(", ")}`;
        })
        .join("\n\n"),
    });
  }

  /** Asks for three affirmations in one grammar. */
  affirmationsGenerateAffirmations(
    input: PromptGenerateAffirmationsInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsGenerateAffirmations, {
      ...this.subjectValues(input.subject),
      ...this.grammarValues(input.grammar),
      affirmationCount: String(input.facets.length),
      documentAnalysis: input.documentAnalysis,
      facets: this.describeFacets(
        input.facets,
        input.affirmations,
        input.rejected,
      ),
    });
  }

  /** Writes the reference document from a research brief. */
  affirmationsGenerateDocument(
    input: PromptSourceAnalysisInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsGenerateDocument, {
      ...this.subjectValues(input.subject),
      sourceAnalysis: input.sourceAnalysis,
    });
  }

  /** Writes the reference document straight from search results. */
  affirmationsGenerateDocumentFromSources(
    input: PromptSourcesInput,
  ): PromptMessage[] {
    return this.messages(
      PROMPT_TEMPLATES.affirmationsGenerateDocumentFromSources,
      { ...this.subjectValues(input.subject), sources: input.sources },
    );
  }

  /** Asks which numbered affirmations repeat one core message, and which affirmation of each group is the keeper. */
  affirmationsJudgeDistinctness(
    input: PromptJudgeDistinctnessInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsJudgeDistinctness, {
      ...this.subjectValues(input.subject),
      affirmations: input.affirmations
        .map(
          ({ facetName, text }, index) =>
            `- ${index + 1}${facetName === undefined ? "" : ` (facet: ${facetName})`}: ${text}`,
        )
        .join("\n"),
    });
  }

  /** Asks for one clashing affirmation rewritten, with the facets, their usage and the wording to avoid. */
  affirmationsRewriteAffirmation(
    input: PromptRewriteAffirmationInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsRewriteAffirmation, {
      ...this.subjectValues(input.subject),
      ...this.grammarValues(input.grammar),
      affirmations: input.affirmations
        .map(({ text }) => `- ${text}`)
        .join("\n"),
      avoid: input.avoid.map((text) => `- ${text}`).join("\n"),
      documentAnalysis: input.documentAnalysis,
      facetDirection: this.facetDirection(input),
      facets: this.describeFacets(input.facets),
      facetUsage: input.facetUsage
        .map(({ count, facetName }) => `- ${facetName}: used ${count} times`)
        .join("\n"),
      replacing: input.replacing,
    });
  }

  /** Asks whether an affirmation matches its grammar. */
  affirmationsValidateAffirmation(
    input: PromptValidateGrammarInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsValidateAffirmation, {
      ...this.grammarValues(input.grammar),
      affirmationText: input.affirmationText,
    });
  }

  /** Asks whether an affirmation is rooted in its subject's document. */
  affirmationsValidateAffirmationSubject(
    input: PromptValidateSubjectInput,
  ): PromptMessage[] {
    return this.messages(
      PROMPT_TEMPLATES.affirmationsValidateAffirmationSubject,
      {
        ...this.subjectValues(input.subject),
        affirmationText: input.affirmationText,
        document: input.document,
      },
    );
  }

  /** Lists a subject's facets from its thematic brief, at most one per affirmation wanted. */
  affirmationsWriteFacets(input: PromptWriteFacetsInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsWriteFacets, {
      ...this.subjectValues(input.subject),
      affirmationsWanted: String(input.affirmationsWanted),
      documentAnalysis: input.documentAnalysis,
      minimumFacets: String(input.minimumFacets),
    });
  }

  /**
   * Builds the name, specifiers and rules a grammar prompt quotes; the name is
   * the emoji and the stored grammar name.
   */
  public describeGrammar(grammar: PromptGrammar): GrammarDescription {
    const names = GRAMMAR_SPECIFIER_ORDER.flatMap((axis) => {
      const value = grammar[axis];

      return value ? [value.name] : [];
    });

    return {
      examples: grammar.examples.join("; "),
      name: `${grammar.emoji} ${grammar.name}`,
      specifierDescriptions: this.grammarRules(grammar)
        .map((rule) => `- ${rule}`)
        .join("\n"),
      specifiers: names.map((name) => this.toSpecifier(name)),
    };
  }

  /** A subject type in Title Case, as the prompts name it: `tarot-card` is `Tarot Card`. */
  public describeSubjectType(subjectType: string): string {
    return subjectType
      .split("-")
      .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
      .join(" ");
  }

  /** Fills each `{name}` in one pass, so a value is never read as a placeholder. */
  public renderTemplate(
    template: string,
    values: Readonly<Record<string, string>>,
  ): string {
    return template.replace(PLACEHOLDER, (_match, name: string) => {
      const value = values[name];

      if (value === undefined) {
        throw new Error(`The prompt template has no value for {${name}}`);
      }

      return value;
    });
  }

  /** The web search query for a subject. */
  searchSourcesQuery(subject: PromptSubject): string {
    return this.renderTemplate(
      SEARCH_SOURCES_QUERY_TEMPLATE,
      this.subjectValues(subject),
    );
  }
}
