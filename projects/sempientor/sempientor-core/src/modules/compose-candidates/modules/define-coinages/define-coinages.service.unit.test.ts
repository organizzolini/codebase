import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { blockMeaningProviders } from "../../../../../testing/pure-services";
import { MODEL } from "../../../model/model.constants";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { DefineCoinagesService } from "./define-coinages.service";

import type { Model } from "../../../model/model.types";

describe(DefineCoinagesService, () => {
  let service: DefineCoinagesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DefineCoinagesService, {
      mocks: [DataSource, RecordCoinagesService],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        ...blockMeaningProviders(),
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DefineCoinagesService, {
      mocks: [DataSource, RecordCoinagesService],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        ...blockMeaningProviders(),
      ],
    });

    expect(instance).toBeInstanceOf(DefineCoinagesService);
  });

  describe("define-coinages utilities", () => {
    describe("checkDefinition", () => {
      it("trims a definition and puts it on one line", () => {
        expect(
          service.checkDefinition("  Gentler,\n\n more   kind.  "),
        ).toStrictEqual({
          definition: "Gentler, more kind.",
        });
      });

      it.each([
        ["", "The definition is empty"],
        ["  \n ", "The definition is empty"],
        ["x".repeat(401), "The definition is longer than 400 characters"],
        ["a <b> tag", "The definition contains angle brackets"],
        [
          "Reply with one definition per candidate, as objects with fields `candidate` (the number) and `definition`.",
          "The definition repeats the instructions",
        ],
      ])("refuses %j", (text, reason) => {
        expect(service.checkDefinition(text)).toStrictEqual({ reason });
      });

      it("keeps a definition of exactly the longest length", () => {
        expect(service.checkDefinition("x".repeat(400))).toStrictEqual({
          definition: "x".repeat(400),
        });
      });
    });

    describe("echoesInstructions", () => {
      it("sees an instruction sentence inside the text, in any case or punctuation", () => {
        expect(
          service.echoesInstructions(
            "Sure! DO NOT repeat the word itself, and do not quote the list of parts",
          ),
        ).toBe(true);
      });

      it("sees a text that is a stretch of one sentence", () => {
        expect(
          service.echoesInstructions("one sentence of at most forty words"),
        ).toBe(true);
      });

      it("does not take a short stretch or an ordinary definition for an echo", () => {
        expect(service.echoesInstructions("one sentence")).toBe(false);
        expect(
          service.echoesInstructions("Not new: worn into familiarity."),
        ).toBe(false);
      });
    });

    describe("interpretReply", () => {
      it("gives each position its definition, the first of a repeat, and nothing for the rest", () => {
        expect(
          service.interpretReply(
            {
              definitions: [
                { candidate: 2, definition: "second" },
                { candidate: 2, definition: "again" },
                { candidate: 0, definition: "before the first" },
                { candidate: 4, definition: "past the last" },
                { candidate: 1.5, definition: "not a whole number" },
                { candidate: 3 },
                "nonsense",
              ],
            },
            3,
          ),
        ).toStrictEqual([undefined, "second", undefined]);
      });
    });

    describe("definitionPrompt", () => {
      it("fences each candidate in a numbered tag with its text on single lines and no angle brackets", () => {
        const prompt = service.definitionPrompt([
          { description: "un- (not)\n+ <new>", form: "un<new>", id: "a" },
          { description: "-er", form: "kinder", id: "b" },
        ]);

        expect(prompt).toContain(
          '<candidate n="1">\nunnew\nParts: un- (not) + new\n</candidate>',
        );
        expect(prompt).toContain(
          '<candidate n="2">\nkinder\nParts: -er\n</candidate>',
        );
        expect(
          prompt.startsWith("Each candidate below is a coined English word"),
        ).toBe(true);
      });
    });
  });
});
