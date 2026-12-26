import { beforeAll, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorSelectReadingsModule,
  SempientorSelectReadingsService,
  SempientorSemantService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../../../testing/standard-output";

import { SemantCommand } from "./semant.command";

import type { SemantResult } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorSemantService];

const RESULT: SemantResult = {
  attested: false,
  dictionary: null,
  includeDictionary: true,
  language: "en",
  model: "model",
  note: null,
  quotaExhausted: false,
  readings: [
    {
      affixUsage: 1,
      failure: null,
      morphemes: [
        {
          form: "un",
          kind: "prefix",
          morphemeId: "m",
          senses: [
            {
              definition: "not",
              members: 2,
              position: 0,
              senseId: "s",
              source: "induced",
            },
          ],
        },
      ],
      sequence: 1,
      stated: true,
      synthesis: {
        alternatives: [],
        commentary: "Un reverses.",
        partOfSpeech: "adj",
        primary: "Not so.",
      },
    },
  ],
  requests: 1,
  sequencesFound: 1,
  source: "synthesis",
  truncated: false,
  version: "version",
  word: "unhappy",
};

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<SemantCommand> {
  semant: DeepMocked<SempientorSemantService>;
}

/** The command built over a mocked service that answers with the result. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SemantCommand, {
    imports: [SempientorSelectReadingsModule],
    mocks: MOCKS,
  });
  const semant = built.mock(SempientorSemantService);

  semant.semant.mockResolvedValue(RESULT);

  return { ...built, semant };
}

describe(SemantCommand, () => {
  let selectReadingsService: SempientorSelectReadingsService;

  beforeAll(async () => {
    const { module } = await build();
    selectReadingsService = module.get(SempientorSelectReadingsService, {
      strict: false,
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SemantCommand, {
      imports: [SempientorSelectReadingsModule],
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(SemantCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SemantCommand, {
      imports: [SempientorSelectReadingsModule],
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

    it("turns the dictionary on and off", async () => {
      expect.hasAssertions();

      const { instance } = await build();

      expect(instance.parseIncludeDictionary()).toBe(true);
      expect(instance.parseNoIncludeDictionary()).toBe(false);
    });

    it("passes the language through", async () => {
      const { instance } = await build();

      expect(instance.parseLanguage("de")).toBe("de");
    });

    it("takes a whole number of readings to skip from zero and nothing else", async () => {
      expect.hasAssertions();

      const { instance } = await build();

      expect(instance.parseOffset("0")).toBe(0);
      expect(instance.parseOffset("3")).toBe(3);

      expect(() => instance.parseOffset("-1")).toThrow("Too small");
      expect(() => instance.parseOffset("2.5")).toThrow("expected int");
      expect(() => instance.parseOffset("7abc")).toThrow("expected number");
    });

    it("takes a whole number of readings from 1 to 10 and nothing else", async () => {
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
    it("reads the word with the options and prints the Markdown on standard output", async () => {
      expect.hasAssertions();

      const { instance, semant } = await build();
      const output = await captureStandardOutput(async () =>
        instance.run(["unhappy"], {
          includeDictionary: false,
          language: "en",
          limit: 2,
          offset: 3,
        }),
      );

      expect(semant.semant).toHaveBeenCalledExactlyOnceWith({
        includeDictionary: false,
        language: "en",
        limit: 2,
        offset: 3,
        word: "unhappy",
      });
      expect(output.startsWith("# unhappy\n")).toBe(true);
      expect(output.endsWith("\n")).toBe(true);
      expect(output).toContain("- Definition: Not so.");
    });

    it("prints the JSON result when asked and nothing else", async () => {
      expect.hasAssertions();

      const { instance } = await build();
      const output = await captureStandardOutput(async () =>
        instance.run(["unhappy"], { format: "json" }),
      );

      expect(JSON.parse(output)).toStrictEqual(RESULT);
      expect(output).toBe(
        `${selectReadingsService.renderSemant(RESULT, "json")}\n`,
      );
    });

    it("leaves the options the user did not give to the service's defaults", async () => {
      expect.hasAssertions();

      const { instance, semant } = await build();

      await captureStandardOutput(async () => instance.run(["unhappy"], {}));

      expect(semant.semant).toHaveBeenCalledExactlyOnceWith({
        includeDictionary: undefined,
        language: undefined,
        limit: undefined,
        offset: undefined,
        word: "unhappy",
      });
    });

    it("lets an error through, so the command exits non-zero, and prints nothing", async () => {
      expect.hasAssertions();

      const { instance, semant } = await build();

      semant.semant.mockRejectedValue(new Error("boom"));

      let failure: unknown;
      const output = await captureStandardOutput(async () => {
        failure = await instance
          .run(["unhappy"], {})
          .catch((error: unknown) => error);
      });

      expect(failure).toStrictEqual(new Error("boom"));
      expect(output).toBe("");
    });
  });
});
