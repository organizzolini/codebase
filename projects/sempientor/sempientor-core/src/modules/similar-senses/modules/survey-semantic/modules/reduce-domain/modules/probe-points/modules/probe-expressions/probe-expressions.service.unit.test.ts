import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProbeExpressionError } from "../../probe-points.constants";

import { ProbeExpressionsService } from "./probe-expressions.service";

describe(ProbeExpressionsService, () => {
  let service: ProbeExpressionsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProbeExpressionsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProbeExpressionsService);

    expect(instance).toBeInstanceOf(ProbeExpressionsService);
  });

  describe("parseProbeExpression", () => {
    it("reads a lone sense as itself", () => {
      expect(service.parseProbeExpression(["a"])).toStrictEqual([
        { sense: "a", weight: 1 },
      ]);
    });

    it("reads signs and weights", () => {
      expect(
        service.parseProbeExpression(["a", "-", "0.5*b", "+", "2*c"]),
      ).toStrictEqual([
        { sense: "a", weight: 1 },
        { sense: "b", weight: -0.5 },
        { sense: "c", weight: 2 },
      ]);
    });

    it.each([
      [[], "empty"],
      [["a", "+"], "operator"],
      [["a", "b"], "before"],
      [["+", "a"], "not"],
      [["-", "a"], "not"],
      [["a", "+", "x*y*z"], "not"],
      [["a", "+", "-1*b"], "positive"],
      [["a", "+", "nope*b"], "positive"],
      [["a", "+", "2*"], "not"],
    ])("rejects %j", (tokens, fragment) => {
      expect(() => service.parseProbeExpression(tokens)).toThrow(
        ProbeExpressionError,
      );
      expect(() => service.parseProbeExpression(tokens)).toThrow(fragment);
    });
  });

  describe("parseSenseReference", () => {
    it("reads an id as itself", () => {
      const id = "00000000-0000-4000-8000-000000000001";

      expect(service.parseSenseReference(id)).toStrictEqual({ id });
    });

    it.each([
      ["king", { lemma: "king", partOfSpeech: null, position: null }],
      ["king#noun", { lemma: "king", partOfSpeech: "noun", position: null }],
      ["king#noun#2", { lemma: "king", partOfSpeech: "noun", position: 2 }],
      [
        "king#noun#2147483647",
        { lemma: "king", partOfSpeech: "noun", position: 2_147_483_647 },
      ],
    ])("reads %s", (reference, expected) => {
      expect(service.parseSenseReference(reference)).toStrictEqual(expected);
    });

    it.each([
      "#noun",
      "king#",
      "king#noun#x",
      "king#noun#-1",
      "a#b#0#c",
      "king#noun#2147483648",
      "king#noun#99999999999",
    ])("rejects %s", (reference) => {
      expect(() => service.parseSenseReference(reference)).toThrow(
        ProbeExpressionError,
      );
    });
  });
});
