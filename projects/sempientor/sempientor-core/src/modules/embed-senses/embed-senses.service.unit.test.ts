import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../model/model.constants";

import { EmbeddingWidthError } from "./embed-senses.constants";
import { EmbedSensesService } from "./embed-senses.service";

import type { Model } from "../model/model.types";

describe(EmbedSensesService, () => {
  let service: EmbedSensesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(EmbedSensesService, {
      mocks: [DataSource],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbedSensesService, {
      mocks: [DataSource],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(EmbedSensesService);
  });

  describe("embed senses", () => {
    describe("vectorLiteral", () => {
      it("writes the numbers in brackets, comma separated", () => {
        expect.hasAssertions();
        expect(service.vectorLiteral([0.5, -1, 0])).toBe("[0.5,-1,0]");
      });
    });

    describe("assertVectorWidth", () => {
      it("accepts vectors of the width and refuses one of another", () => {
        expect.hasAssertions();
        expect(() => {
          service.assertVectorWidth(
            [
              [1, 2],
              [3, 4],
            ],
            2,
          );
        }).not.toThrow();
        expect(() => {
          service.assertVectorWidth([[1, 2], [3]], 2);
        }).toThrow(EmbeddingWidthError);
      });
    });
  });
});
