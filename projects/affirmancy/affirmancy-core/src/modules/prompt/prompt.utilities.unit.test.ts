import { describe, expect, it } from "vitest";

import {
  GRAMMAR_EXPECTATIONS,
  GRAMMAR_INPUTS,
} from "../../../testing/prompt.fixtures";

import { describeGrammar, renderTemplate } from "./prompt.utilities";

describe("the prompt utilities", () => {
  describe(renderTemplate, () => {
    it("fills every placeholder, repeats included", () => {
      expect(
        renderTemplate('"{name}" is {name}, {kind}', {
          kind: "a card",
          name: "Fool",
        }),
      ).toBe('"Fool" is Fool, a card');
    });

    it("leaves braces that are not placeholders and does not read values as placeholders", () => {
      expect(renderTemplate('{"valid": true} {text}', { text: "{name}" })).toBe(
        '{"valid": true} {name}',
      );
    });

    it("throws on a placeholder with no value", () => {
      expect(() =>
        renderTemplate("{name} {missing}", { name: "Fool" }),
      ).toThrow("The prompt template has no value for {missing}");
    });
  });

  describe(describeGrammar, () => {
    it("names the grammar and joins its examples", () => {
      expect(describeGrammar(GRAMMAR_INPUTS.firstSingular)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.firstSingular,
      );
    });

    it("describes a first person plural subject as we", () => {
      expect(describeGrammar(GRAMMAR_INPUTS.firstPlural)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.firstPlural,
      );
      expect(
        describeGrammar(GRAMMAR_INPUTS.firstPlural).specifierDescriptions,
      ).toContain("- Subject is 'we' (first person plural).");
    });

    it("uses the person's own note for any other person", () => {
      expect(describeGrammar(GRAMMAR_INPUTS.third)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.third,
      );
      expect(describeGrammar(GRAMMAR_INPUTS.second)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.second,
      );
    });

    it("falls back to the person's note when the number is unset", () => {
      expect(describeGrammar(GRAMMAR_INPUTS.firstWithoutNumber)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.firstWithoutNumber,
      );
    });

    it("omits axes the grammar leaves to the model", () => {
      expect(describeGrammar(GRAMMAR_INPUTS.unspecifiedPerson)).toStrictEqual(
        GRAMMAR_EXPECTATIONS.unspecifiedPerson,
      );
    });

    it("treats an axis left out of the input as unset", () => {
      expect(
        describeGrammar({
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
        describeGrammar({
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
