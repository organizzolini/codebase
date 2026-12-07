import type { ESLint, Rule } from "eslint";

// 🪪 Rule

/** Bans a TypeScript `enum`; an `as const` object with a derived union takes its place. */
export const noEnumRule: Rule.RuleModule = {
  create: (context) => ({
    TSEnumDeclaration: (node: Rule.Node) => {
      context.report({ messageId: "noEnum", node });
    },
  }),
  meta: {
    docs: {
      description:
        "Disallow TypeScript enums in favor of `as const` objects with a derived union type.",
    },
    messages: {
      noEnum:
        "Use an `as const` object and a derived union type, not an `enum`.",
    },
    schema: [],
    type: "problem",
  },
};

/** The flat-config plugin object `configuration/eslint.config.ts` registers. */
export const noEnumPlugin: ESLint.Plugin = {
  rules: { "no-enum": noEnumRule },
};
