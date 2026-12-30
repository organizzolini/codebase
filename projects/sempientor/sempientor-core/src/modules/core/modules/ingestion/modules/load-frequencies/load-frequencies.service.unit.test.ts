import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FileImportService } from "../../../file-import/file-import.service";

import { LoadFrequenciesService } from "./load-frequencies.service";

const service = new LoadFrequenciesService(createMock<FileImportService>());

describe(LoadFrequenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LoadFrequenciesService, {
      mocks: [FileImportService],
    });

    expect(instance).toBeInstanceOf(LoadFrequenciesService);
  });

  describe("load frequencies utilities", () => {
    describe("parseFrequencyLine", () => {
      it("reads a word and its count", () => {
        expect(service.parseFrequencyLine("unfasten\t2")).toStrictEqual({
          kind: "row",
          occurrences: 2,
          word: "unfasten",
        });
      });

      it("trims the word and the count", () => {
        expect(service.parseFrequencyLine(" Unseemly \t 1 ")).toStrictEqual({
          kind: "row",
          occurrences: 1,
          word: "Unseemly",
        });
      });

      it("calls a blank line blank", () => {
        expect(service.parseFrequencyLine("  ")).toStrictEqual({
          kind: "blank",
        });
      });

      it.each([
        ["no tab", "unfasten 2"],
        ["no count", "unfasten\t"],
        ["no word", "\t2"],
        ["a fractional count", "unfasten\t2.5"],
        ["a negative count", "unfasten\t-2"],
        ["a count past the safe integers", "unfasten\t99999999999999999999"],
        ["a third column", "unfasten\t2\t7"],
      ])("calls a line with %s malformed", (_reason, line) => {
        expect(service.parseFrequencyLine(line)).toStrictEqual({
          kind: "malformed",
        });
      });
    });
  });
});
