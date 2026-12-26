import { ConfigService } from "@nestjs/config";
import { DataSource } from "typeorm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { SubjectModule } from "@codebase/affirmancy-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InputError } from "./input.constants";
import { InputService } from "./input.service";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  imports: [SubjectModule],
  mocks: [ConfigService, DataSource],
};

describe(InputService, () => {
  let built: BuiltTestingModule<InputService>;
  let configuration: DeepMocked<ConfigService>;
  let service: InputService;

  /** Sets the environment variables the service can read; every other one is unset. */
  function setVariables(variables: Record<string, string> = {}): void {
    configuration.get.mockImplementation((name: string) => variables[name]);
  }

  beforeAll(async () => {
    built = await buildTestingModule(InputService, moduleOptions);
    configuration = built.mock(ConfigService);
    service = built.instance;
  });

  beforeEach(() => {
    setVariables();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InputService, moduleOptions);

    expect(instance).toBeInstanceOf(InputService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(InputService, moduleOptions);
  });

  describe("variableName", () => {
    it("turns a flag into AFFIRMANCY_ and its name in upper snake case", () => {
      expect(service.variableName("limit")).toBe("AFFIRMANCY_LIMIT");
      expect(service.variableName("thread-format")).toBe(
        "AFFIRMANCY_THREAD_FORMAT",
      );
    });
  });

  describe("collectValues", () => {
    it("starts a list from the first value", () => {
      expect(service.collectValues("tarot-card")).toStrictEqual(["tarot-card"]);
    });

    it("splits a comma list, trimming each value and dropping empty ones", () => {
      expect(service.collectValues(" rune , chakra,,")).toStrictEqual([
        "rune",
        "chakra",
      ]);
    });

    it("appends to the values an earlier use of the flag collected", () => {
      expect(
        service.collectValues("chakra,rune", ["tarot-card"]),
      ).toStrictEqual(["tarot-card", "chakra", "rune"]);
    });
  });

  describe("list", () => {
    it("takes the command line over the variable", () => {
      setVariables({ AFFIRMANCY_TYPE: "rune" });

      expect(service.list("type", ["chakra"])).toStrictEqual(["chakra"]);
    });

    it("falls back to the variable's comma list", () => {
      setVariables({ AFFIRMANCY_TYPE: "rune, chakra" });

      expect(service.list("type", undefined)).toStrictEqual(["rune", "chakra"]);
    });

    it("is empty when neither gives a value, and an empty variable counts as unset", () => {
      expect(service.list("type", undefined)).toStrictEqual([]);

      setVariables({ AFFIRMANCY_TYPE: "  " });

      expect(service.list("type", undefined)).toStrictEqual([]);
    });
  });

  describe("text", () => {
    it("takes the command line, then the variable, then nothing", () => {
      setVariables({ AFFIRMANCY_SUBJECT: "from-variable" });

      expect(service.text("subject", "from-command-line")).toBe(
        "from-command-line",
      );
      expect(service.text("subject", undefined)).toBe("from-variable");

      setVariables();

      expect(service.text("subject", undefined)).toBeUndefined();
    });
  });

  describe("choice", () => {
    const choices = ["json", "markdown"] as const;

    it("takes the command line over the variable", () => {
      setVariables({ AFFIRMANCY_FORMAT: "markdown" });

      expect(service.choice("format", "json", choices)).toBe("json");
    });

    it("falls back to the variable, then to nothing", () => {
      setVariables({ AFFIRMANCY_FORMAT: "json" });

      expect(service.choice("format", undefined, choices)).toBe("json");

      setVariables();

      expect(service.choice("format", undefined, choices)).toBeUndefined();
    });

    it("names the flag and the variable when the command line value is wrong", () => {
      expect(() => service.choice("format", "yaml", choices)).toThrow(
        new InputError(
          '--format (or AFFIRMANCY_FORMAT) must be one of json, markdown, not "yaml"',
        ),
      );
    });

    it("names the flag and the variable when the variable is wrong", () => {
      setVariables({ AFFIRMANCY_FORMAT: "yaml" });

      expect(() => service.choice("format", undefined, choices)).toThrow(
        '--format (or AFFIRMANCY_FORMAT) must be one of json, markdown, not "yaml"',
      );
    });
  });

  describe("wholeNumber", () => {
    it("parses the command line before the variable", () => {
      setVariables({ AFFIRMANCY_LIMIT: "5" });

      expect(service.wholeNumber("limit", "3", 1)).toBe(3);
      expect(service.wholeNumber("limit", undefined, 1)).toBe(5);
    });

    it("is undefined when neither gives a value", () => {
      expect(service.wholeNumber("limit", undefined, 1)).toBeUndefined();
    });

    it.each(["0", "-2", "1.5", "many"])(
      "refuses %j, naming the flag and the variable",
      (value) => {
        expect(() => service.wholeNumber("limit", value, 1)).toThrow(
          `--limit (or AFFIRMANCY_LIMIT) must be a whole number of at least 1, not "${value}"`,
        );
      },
    );
  });

  describe("switchOn", () => {
    it("takes the command line over the variable", () => {
      setVariables({ AFFIRMANCY_MESSAGES: "false" });

      expect(service.switchOn("messages", true)).toBe(true);
    });

    it.each(["1", "true", "TRUE"])("reads %j as on", (value) => {
      setVariables({ AFFIRMANCY_MESSAGES: value });

      expect(service.switchOn("messages", undefined)).toBe(true);
    });

    it.each(["0", "false"])("reads %j as off", (value) => {
      setVariables({ AFFIRMANCY_MESSAGES: value });

      expect(service.switchOn("messages", undefined)).toBe(false);
    });

    it("is off when nothing sets it", () => {
      expect(service.switchOn("messages", undefined)).toBe(false);
    });

    it("refuses another value, naming the flag and the variable", () => {
      setVariables({ AFFIRMANCY_MESSAGES: "maybe" });

      expect(() => service.switchOn("messages", undefined)).toThrow(
        '--messages (or AFFIRMANCY_MESSAGES) must be one of 1, true, 0, false, not "maybe"',
      );
    });
  });

  describe("threadInput", () => {
    it("defaults to markdown without the messages", () => {
      expect(service.threadInput({})).toStrictEqual({
        format: "markdown",
        includeMessages: false,
      });
    });

    it("reads the variables when the command line is silent", () => {
      setVariables({ AFFIRMANCY_FORMAT: "json", AFFIRMANCY_MESSAGES: "true" });

      expect(service.threadInput({})).toStrictEqual({
        format: "json",
        includeMessages: true,
      });
    });

    it("lets the command line win", () => {
      setVariables({ AFFIRMANCY_FORMAT: "json" });

      expect(service.threadInput({ format: "markdown" })).toStrictEqual({
        format: "markdown",
        includeMessages: false,
      });
    });
  });

  describe("threadsInput", () => {
    it("defaults to twenty threads with no filter", () => {
      expect(service.threadsInput({})).toStrictEqual({ limit: 20 });
    });

    it("reads every flag from the command line", () => {
      expect(
        service.threadsInput({
          kind: "reference",
          limit: "5",
          subject: "fehu",
        }),
      ).toStrictEqual({ kind: "reference", limit: 5, subjectSlug: "fehu" });
    });

    it("reads every flag from the variables when the command line is silent", () => {
      setVariables({
        AFFIRMANCY_KIND: "affirmations",
        AFFIRMANCY_LIMIT: "7",
        AFFIRMANCY_SUBJECT: "mercury",
      });

      expect(service.threadsInput({})).toStrictEqual({
        kind: "affirmations",
        limit: 7,
        subjectSlug: "mercury",
      });
    });

    it("refuses a kind that is not one, naming the flag and the variable", () => {
      expect(() => service.threadsInput({ kind: "nonsense" })).toThrow(
        /^--kind \(or AFFIRMANCY_KIND\) must be one of .*, not "nonsense"$/u,
      );
    });
  });
});
