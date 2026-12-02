import { Injectable } from "@nestjs/common";
import pluralize from "pluralize";

import {
  PROMPT_TEMPLATES,
  SEARCH_SOURCES_QUERY_TEMPLATE,
} from "./prompt-template.constants";
import { describeGrammar, renderTemplate } from "./prompt.utilities";

import type {
  PromptDocumentInput,
  PromptGenerateAffirmationsInput,
  PromptGrammar,
  PromptMessage,
  PromptSourceAnalysisInput,
  PromptSourcesInput,
  PromptSubject,
  PromptTemplate,
  PromptValidateGrammarInput,
  PromptValidateSubjectInput,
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

  /** The placeholders a grammar fills, as the Python prompts named them. */
  private grammarValues(grammar: PromptGrammar): Record<string, string> {
    const description = describeGrammar(grammar);

    return {
      grammarDescription: grammar.description,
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
      categoryName: subject.category.name,
      categoryNamePlural: pluralize(subject.category.name),
      subjectName: subject.name,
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

  /** Asks for three affirmations in one grammar. */
  affirmationsGenerateAffirmations(
    input: PromptGenerateAffirmationsInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.affirmationsGenerateAffirmations, {
      ...this.subjectValues(input.subject),
      ...this.grammarValues(input.grammar),
      documentAnalysis: input.documentAnalysis,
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

  /** The web search query for a subject. */
  searchSourcesQuery(subject: PromptSubject): string {
    return renderTemplate(
      SEARCH_SOURCES_QUERY_TEMPLATE,
      this.subjectValues(subject),
    );
  }

  /** Analyzes search results into a brief of semantic facets. */
  semanticAnalyzeSources(input: PromptSourcesInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.semanticAnalyzeSources, {
      ...this.subjectValues(input.subject),
      sources: input.sources,
    });
  }

  /** Writes the semantic document from a research brief. */
  semanticGenerateDocument(input: PromptSourceAnalysisInput): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.semanticGenerateDocument, {
      ...this.subjectValues(input.subject),
      sourceAnalysis: input.sourceAnalysis,
    });
  }

  /** Writes the semantic document straight from search results. */
  semanticGenerateDocumentFromSources(
    input: PromptSourcesInput,
  ): PromptMessage[] {
    return this.messages(PROMPT_TEMPLATES.semanticGenerateDocumentFromSources, {
      ...this.subjectValues(input.subject),
      sources: input.sources,
    });
  }
}
