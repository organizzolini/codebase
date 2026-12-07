import {
  FIRST_PERSON_PLURAL_RULE,
  FIRST_PERSON_SINGULAR_RULE,
  GRAMMAR_RULE_ORDER,
  GRAMMAR_SPECIFIER_ORDER,
  PLACEHOLDER,
} from "./prompt.constants";

import type { GrammarDescription, PromptGrammar } from "./prompt.types";

// 🌎 Public Functions

/**
 * Builds the name, specifiers and rules a grammar prompt quotes; the name is
 * the emoji and the stored grammar name.
 */
export function describeGrammar(grammar: PromptGrammar): GrammarDescription {
  const names = GRAMMAR_SPECIFIER_ORDER.flatMap((axis) => {
    const value = grammar[axis];

    return value ? [value.name] : [];
  });

  return {
    examples: grammar.examples.join("; "),
    name: `${grammar.emoji} ${grammar.name}`,
    specifierDescriptions: grammarRules(grammar)
      .map((rule) => `- ${rule}`)
      .join("\n"),
    specifiers: names.map((name) => toSpecifier(name)),
  };
}

/** A subject type in Title Case, as the prompts name it: `tarot-card` is `Tarot Card`. */
export function describeSubjectType(subjectType: string): string {
  return subjectType
    .split("-")
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

/** Fills each `{name}` in one pass, so a value is never read as a placeholder. */
export function renderTemplate(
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

// 🔏 Private Functions

/** The rules a grammar sets, then its person's: the Python `specifier_descriptions`. */
function grammarRules(grammar: PromptGrammar): string[] {
  return [
    ...GRAMMAR_RULE_ORDER.map((axis) => grammar[axis]?.note),
    personRule(grammar),
  ].filter((rule): rule is string => rule !== undefined && rule !== "");
}

/** The rule a subject's person and number add, if any. */
function personRule(grammar: PromptGrammar): string | undefined {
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

/** The upper snake case specifier the prompts quote for a display name: `Non Finite` becomes `NON_FINITE`. */
function toSpecifier(name: string): string {
  return name.toUpperCase().replaceAll(" ", "_");
}
