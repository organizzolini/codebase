import {
  FIRST_PERSON_PLURAL_RULE,
  FIRST_PERSON_SINGULAR_RULE,
  GRAMMAR_RULE_ORDER,
  GRAMMAR_SPECIFIER_ORDER,
  PLACEHOLDER,
} from "./prompt.constants";

import type { GrammarDescription, PromptGrammar } from "./prompt.types";

// 🌎 Utilities

/**
 * Derives the name, specifiers and rules a grammar prompt quotes from a
 * combination's value rows, as the Python `Grammar` computed them.
 */
export function describeGrammar(grammar: PromptGrammar): GrammarDescription {
  const specifiers = GRAMMAR_SPECIFIER_ORDER.flatMap((axis) => {
    const value = grammar[axis];

    return value ? [value.name] : [];
  });

  return {
    examples: grammar.examples.join("; "),
    name: `${grammar.emoji} ${specifiers.map((specifier) => titleCase(specifier)).join(" ")}`,
    specifierDescriptions: grammarRules(grammar)
      .map((rule) => `- ${rule}`)
      .join("\n"),
    specifiers,
  };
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

/** The rules a grammar sets, then its person's: the Python `specifier_descriptions`. */
function grammarRules(grammar: PromptGrammar): string[] {
  return [
    ...GRAMMAR_RULE_ORDER.map((axis) => grammar[axis]?.description),
    personRule(grammar),
  ].filter((rule): rule is string => rule !== undefined && rule !== "");
}

/** The rule a subject's person and number add, if any. */
function personRule(grammar: PromptGrammar): string | undefined {
  const person = grammar.person?.name;
  const number = grammar.number?.name;

  if (person === "FIRST" && number === "SINGULAR") {
    return FIRST_PERSON_SINGULAR_RULE;
  }

  if (person === "FIRST" && number === "PLURAL") {
    return FIRST_PERSON_PLURAL_RULE;
  }

  return grammar.person?.description;
}

/** Title-cases a name, replacing underscores: `NON_FINITE` becomes `Non Finite`. */
function titleCase(name: string): string {
  return name
    .replaceAll("_", " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
