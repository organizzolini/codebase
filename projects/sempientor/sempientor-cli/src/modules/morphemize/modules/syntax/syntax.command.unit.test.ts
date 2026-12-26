import { beforeAll, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorRenderSyntaxModule,
  SempientorRenderSyntaxService,
  SempientorSyntaxService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../../../testing/standard-output";

import { SyntaxCommand } from "./syntax.command";

import type { SyntaxResult } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorSyntaxService];

const RESULT: SyntaxResult = {
  blocked: [],
  candidates: [
    {
      attested: false,
      commentary: "Un negates kind.",
      commentaryFailure: null,
      corpusOccurrences: null,
      flags: {
        blockedByMeaning: false,
        breaksSpelling: false,
        newSense: false,
        partOfSpeechMatches: true,
      },
      form: "unkindly",
      occupants: [],
      parts: [
        {
          definition: "not",
          form: "un",
          gloss: "Not.",
          kind: "prefix",
          memberCount: 7,
          similarity: 0.5,
        },
      ],
      rank: 1,
      rationale: "Joins un and kind.",
      scores: { combined: 0.35, fit: 0.7, score: 0.5 },
      wordId: null,
    },
  ],
  composed: 4,
  description: "not kind",
  eligible: 1,
  includeDictionary: true,
  language: "en",
  meaningJudged: true,
  model: "model",
  notes: [],
  quotaExhausted: false,
  reason: null,
  truncated: false,
  version: "version",
};

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<SyntaxCommand> {
  syntax: DeepMocked<SempientorSyntaxService>;
}

/** The command built over a mocked service that answers with the result. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SyntaxCommand, {
    imports: [SempientorRenderSyntaxModule],
    mocks: MOCKS,
  });
  const syntax = built.mock(SempientorSyntaxService);

  syntax.syntax.mockResolvedValue(RESULT);

  return { ...built, syntax };
}

describe(SyntaxCommand, () => {
  let renderSyntaxService: SempientorRenderSyntaxService;

  beforeAll(async () => {
    const { module } = await build();
    renderSyntaxService = module.get(SempientorRenderSyntaxService, {
      strict: false,
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SyntaxCommand, {
      imports: [SempientorRenderSyntaxModule],
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(SyntaxCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SyntaxCommand, {
      imports: [SempientorRenderSyntaxModule],
      mocks: MOCKS,
    });
  });

  describe("options", () => {
    it("accepts each format and refuses any other", async () => {
      expect.hasAssertions();

      const { instance } = await build();

      expect(instance.parseFormat("markdown")).toBe("markdown");
      expect(instance.parseFormat("json")).toBe("json");
      expect(() => instance.parseFormat("yaml")).toThrow(
        '--format must be markdown or json, not "yaml".',
      );
      expect(() => instance.parseFormat("JSON")).toThrow('not "JSON"');
    });

    it("turns the dictionary on", async () => {
      expect.hasAssertions();

      const { instance } = await build();

      expect(instance.parseIncludeDictionary()).toBe(true);
    });

    it("passes the language through", async () => {
      const { instance } = await build();

      expect(instance.parseLanguage("de")).toBe("de");
    });

    it("takes a whole number of candidates from 1 to 10 and nothing else", async () => {
      expect.hasAssertions();

      const { instance } = await build();

      expect(instance.parseLimit("1")).toBe(1);
      expect(instance.parseLimit("10")).toBe(10);

      for (const value of ["7abc", "", "0", "11", "-1", "2.5", " 3", "1e1"]) {
        expect(() => instance.parseLimit(value)).toThrow(
          `--limit needs a whole number from 1 to 10, not "${value}".`,
        );
      }
    });
  });

  describe("run", () => {
    it("joins the words of the description, delegates with the options and prints the Markdown on standard output", async () => {
      expect.hasAssertions();

      const { instance, syntax } = await build();
      const output = await captureStandardOutput(async () =>
        instance.run(["not", "kind"], {
          includeDictionary: false,
          language: "en",
          limit: 2,
        }),
      );

      expect(syntax.syntax).toHaveBeenCalledExactlyOnceWith({
        description: "not kind",
        includeDictionary: false,
        language: "en",
        limit: 2,
      });
      expect(output.startsWith("# Coinages for: not kind\n")).toBe(true);
      expect(output.endsWith("\n")).toBe(true);
      expect(output).toContain("## 1. unkindly (new coinage)");
    });

    it("prints the JSON result when asked and nothing else", async () => {
      expect.hasAssertions();

      const { instance } = await build();
      const output = await captureStandardOutput(async () =>
        instance.run(["not kind"], { format: "json" }),
      );

      expect(JSON.parse(output)).toStrictEqual(RESULT);
      expect(output).toBe(
        `${renderSyntaxService.renderSyntax(RESULT, "json")}\n`,
      );
    });

    it("leaves the options the user did not give to the service's defaults", async () => {
      expect.hasAssertions();

      const { instance, syntax } = await build();

      await captureStandardOutput(async () => instance.run(["not kind"], {}));

      expect(syntax.syntax).toHaveBeenCalledExactlyOnceWith({
        description: "not kind",
        includeDictionary: undefined,
        language: undefined,
        limit: undefined,
      });
    });

    it("lets an error through, so the command exits non-zero, and prints nothing", async () => {
      expect.hasAssertions();

      const { instance, syntax } = await build();

      syntax.syntax.mockRejectedValue(new Error("boom"));

      let failure: unknown;
      const output = await captureStandardOutput(async () => {
        failure = await instance
          .run(["not kind"], {})
          .catch((error: unknown) => error);
      });

      expect(failure).toStrictEqual(new Error("boom"));
      expect(output).toBe("");
    });
  });
});
