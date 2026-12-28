// 🏷️ Types

/** A subject facet: an image, lesson or tension to draw on. */
export interface Facet {
  readonly imagery: string;
  readonly lesson: string;
  readonly name: string;
}

/** A grammar as the prompts quote it, derived from its axis values. */
export interface GrammarDescription {
  /** The examples joined with `; `, as the prompts quote them. */
  readonly examples: string;
  /** The emoji, then the grammar's name. */
  readonly name: string;
  /** One `- ` bullet per rule, in the order the prompts list them. */
  readonly specifierDescriptions: string;
  /** The upper snake case specifiers of the axis values the grammar sets, in prompt order. */
  readonly specifiers: readonly string[];
}

/** The inputs of the facet matching prompt. */
export interface PromptAssignFacetsInput {
  readonly facets: readonly Facet[];
  /** How many facets each grammar gets. */
  readonly facetsPerGrammar: number;
  readonly grammars: readonly PromptGrammar[];
  readonly subject: PromptSubject;
}

/** The inputs of the document analysis prompt. */
export interface PromptDocumentInput {
  readonly document: string;
  readonly subject: PromptSubject;
}

/** The inputs of the affirmation generation prompt. */
export interface PromptGenerateAffirmationsInput {
  /** Every affirmation stored so far, quoted under its facet. */
  readonly affirmations: readonly PromptTaggedAffirmation[];
  readonly documentAnalysis: string;
  /** The facets this grammar's affirmations draw on, one affirmation each, in order. */
  readonly facets: readonly Facet[];
  readonly grammar: PromptGrammar;
  /** The affirmations earlier attempts had rejected, quoted under their facet. */
  readonly rejected?: readonly PromptRejectedAffirmation[] | undefined;
  readonly subject: PromptSubject;
}

/** A grammar with axis values and examples loaded. */
export interface PromptGrammar {
  readonly aspect?: null | PromptGrammarValue | undefined;
  readonly deixis?: null | PromptGrammarValue | undefined;
  readonly emoji: string;
  /** In order; the first is rank 1. */
  readonly examples: readonly string[];
  readonly form?: null | PromptGrammarValue | undefined;
  readonly mood?: null | PromptGrammarValue | undefined;
  readonly name: string;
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

/** The judge's inputs: the affirmations, numbered from 1 in order. */
export interface PromptJudgeDistinctnessInput {
  readonly affirmations: readonly PromptTaggedAffirmation[];
  readonly subject: PromptSubject;
}

/** A LangChain chat message; an alias because it needs an index signature. */
export type PromptMessage = Readonly<{
  content: string;
  role: "system" | "user";
}>;

/** An affirmation a validator rejected, with the facet it was written from. */
export interface PromptRejectedAffirmation {
  readonly facetName: string;
  readonly reason: string;
  readonly text: string;
}

/** The inputs of the rewrite prompt. */
export interface PromptRewriteAffirmationInput {
  /** Every affirmation as it reads now, the one being rewritten included. */
  readonly affirmations: readonly PromptTaggedAffirmation[];
  /** The facet to write from, or none to pick one used least. */
  readonly assignedFacetName: string | undefined;
  /** The other affirmations of the clash to avoid repeating, as their text. */
  readonly avoid: readonly string[];
  readonly documentAnalysis: string;
  readonly facets: readonly Facet[];
  /** How many affirmations each facet has, in facet order. */
  readonly facetUsage: readonly { count: number; facetName: string }[];
  readonly grammar: PromptGrammar;
  /** The rewrites earlier attempts had rejected. */
  readonly rejected?: readonly PromptRejectedAffirmation[] | undefined;
  /** The text of the affirmation being rewritten. */
  readonly replacing: string;
  readonly subject: PromptSubject;
}

/** The inputs of the document prompts that read a research brief. */
export interface PromptSourceAnalysisInput {
  readonly sourceAnalysis: string;
  readonly subject: PromptSubject;
}

/** The inputs of the source analysis prompt, which reads search results. */
export interface PromptSourcesInput {
  readonly sources: string;
  readonly subject: PromptSubject;
}

/** A subject's name and its type's name, all the prompts read. */
export interface PromptSubject {
  readonly name: string;
  /** The type in Title Case, such as `Tarot Card`. */
  readonly typeName: string;
}

/** An affirmation and the facet it was written from, if any. */
export interface PromptTaggedAffirmation {
  readonly facetName?: string | undefined;
  readonly text: string;
}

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

/** The inputs of the facet writing prompt. */
export interface PromptWriteFacetsInput {
  /** How many facets the prompt asks for at most: one per affirmation wanted. */
  readonly affirmationsWanted: number;
  readonly documentAnalysis: string;
  readonly minimumFacets: number;
  readonly subject: PromptSubject;
}
