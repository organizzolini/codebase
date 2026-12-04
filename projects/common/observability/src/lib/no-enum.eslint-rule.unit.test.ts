import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";

import { noEnumRule } from "./no-enum.eslint-rule";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser },
});

ruleTester.run("no-enum", noEnumRule, {
  invalid: [
    {
      code: 'enum Layout { DAY = "day" }',
      errors: [{ messageId: "noEnum" }],
    },
    {
      code: 'export const enum Scale { WEEK = "week" }',
      errors: [{ messageId: "noEnum" }],
    },
  ],
  valid: [
    'export const Layout = { DAY: "day" } as const;',
    'type Layout = "day" | "week";',
  ],
});
