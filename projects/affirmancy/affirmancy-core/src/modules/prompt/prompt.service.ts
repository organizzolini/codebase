import { Injectable } from "@nestjs/common";
import pluralize from "pluralize";

import {
  PROMPT_TEMPLATES,
  SEARCH_SOURCES_QUERY_TEMPLATE,
} from "./prompt.constants";
import { describeGrammar, renderTemplate } from "./prompt.utilities";

import type {
  Facet,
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

  /** The placeholders a grammar fills, as the Python prompts named them. */
  private grammarValues(grammar: PromptGrammar): Record<string, string> {
    const description = describeGrammar(grammar);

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
      { content: renderTemplate(template.system, values), role: "system" },
      { content: renderTemplate(template.user, values), role: "user" },
    ];
  }

  /** The placeholders a subject fills; the plural is what `inflect` gave. */
  private subjectValues(subject: PromptSubject): Record<string, string> {
    return {
      subjectName: subject.name,
      typeName: subject.typeName,
      typeNamePlural: pluralize(subject.typeName),
    };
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
          const { name, specifiers } = describeGrammar(grammar);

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

  /** The web search query for a subject. */
  searchSourcesQuery(subject: PromptSubject): string {
    return renderTemplate(
      SEARCH_SOURCES_QUERY_TEMPLATE,
      this.subjectValues(subject),
    );
  }
}
