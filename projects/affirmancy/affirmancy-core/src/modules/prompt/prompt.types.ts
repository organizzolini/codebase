import type { Subject, SubjectCategory } from "@codebase/affirmancy-db";

// 🏷️ Types

/** A grammar as the prompts quote it, derived from its axis values. */
export interface GrammarDescription {
  /** The examples joined with `; `, as the prompts quote them. */
  readonly examples: string;
  /** The emoji, then each axis value's display name. */
  readonly name: string;
  /** One `- ` bullet per rule, in the order the prompts list them. */
  readonly specifierDescriptions: string;
  /** The upper snake case specifiers of the axis values the grammar sets, in prompt order. */
  readonly specifiers: readonly string[];
}

/** The inputs of the document analysis prompt. */
export interface PromptDocumentInput {
  readonly document: string;
  readonly subject: PromptSubject;
}

/** The inputs of the affirmation generation prompt. */
export interface PromptGenerateAffirmationsInput {
  readonly documentAnalysis: string;
  readonly grammar: PromptGrammar;
  readonly subject: PromptSubject;
}

/** A grammar combination with axis values and examples loaded. */
export interface PromptGrammar {
  readonly aspect?: null | PromptGrammarValue | undefined;
  readonly deixis?: null | PromptGrammarValue | undefined;
  readonly emoji: string;
  /** In order; the first is rank 1. */
  readonly examples: readonly string[];
  readonly form?: null | PromptGrammarValue | undefined;
  readonly mood?: null | PromptGrammarValue | undefined;
  readonly note: string;
  readonly number?: null | PromptGrammarValue | undefined;
  readonly person?: null | PromptGrammarValue | undefined;
  readonly polarity?: null | PromptGrammarValue | undefined;
  readonly tense?: null | PromptGrammarValue | undefined;
  readonly voice?: null | PromptGrammarValue | undefined;
}

/** The nine axes a grammar chooses a value on. */
export type PromptGrammarAxis =
  | "aspect"
  | "deixis"
  | "form"
  | "mood"
  | "number"
  | "person"
  | "polarity"
  | "tense"
  | "voice";

/** One chosen axis value and the rule it asks for. */
export interface PromptGrammarValue {
  readonly name: string;
  readonly note: string;
}

/** A LangChain chat message; an alias because it needs an index signature. */
export type PromptMessage = Readonly<{
  content: string;
  role: "system" | "user";
}>;

/** The inputs of the document prompts that read a research brief. */
export interface PromptSourceAnalysisInput {
  readonly sourceAnalysis: string;
  readonly subject: PromptSubject;
}

/** The inputs of the document prompts that read search results. */
export interface PromptSourcesInput {
  readonly sources: string;
  readonly subject: PromptSubject;
}

/** A subject and its category's name, which is all the prompts read. */
export type PromptSubject = Pick<Subject, "name"> & {
  readonly category: Pick<SubjectCategory, "name">;
};

/** The system and user text of one prompt. */
export interface PromptTemplate {
  readonly system: string;
  readonly user: string;
}

/** The inputs of the grammar validation prompt. */
export interface PromptValidateGrammarInput {
  readonly affirmationText: string;
  readonly grammar: PromptGrammar;
}

/** The inputs of the subject validation prompt. */
export interface PromptValidateSubjectInput {
  readonly affirmationText: string;
  readonly document: string;
  readonly subject: PromptSubject;
}
