import { DiscoveryModule } from "@nestjs/core";
import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesModule } from "../../../../../../attributes.module";
import { AttributesService } from "../../../../../../attributes.service";

import { PatternAttributesService } from "./pattern-attributes.service";

import type { AttributeKey } from "../../../../../../attributes.types";

/**
 * Codes, each with the pattern it is sorted into. Every pattern has one, and
 * those with no pattern once passed for a chain, a clasp or a swirl.
 */
const SAMPLE: readonly (readonly [
  code: string,
  patterns: readonly AttributeKey[],
])[] = [
  ["02x04y251e1e29", ["isAntlers"]],
  ["01x03y4cb", ["isArcade"]],
  ["01x03y4c8", ["isBars"]],
  ["02x02y56a9", ["isBattlements"]],
  ["02x03y56cca9", ["isBattlements"]],
  ["02x03y569a21", ["isBeads"]],
  ["03x03y23561ca39", ["isBoxes"]],
  ["02x03y126588", ["isBrackets"]],
  ["02x04y251e7ba1", ["isBrambles"]],
  ["03x03y2541eb2b1", ["isBranches"]],
  ["02x03y377bb3", ["isBricks"]],
  ["02x04y44dedaa1", ["isBurrs"]],
  ["02x04y44ededa9", ["isCages"]],
  ["04x04y335661ccc29ca339", ["isChain"]],
  ["04x03y4635c84ca398", ["isClasps"]],
  ["02x04y65c8c4a9", ["isCoils"]],
  ["02x03y252d29", ["isComb"]],
  ["02x03y56ff9a", ["isCross"]],
  ["02x03y123321", ["isDashes"]],
  ["01x03y000", ["isDots"]],
  ["06x04y33563361cc25c29a1ca33339", ["isDoubleChain"]],
  ["02x03y254892", ["isElbows"]],
  ["02x03y56ad3b", ["isFiligree"]],
  ["02x03y56daa1", ["isFlags"]],
  ["02x03y251e29", ["isFork"]],
  ["02x03y44ed88", ["isGirders"]],
  ["03x02y2712b1", ["isGirders"]],
  ["02x04y44deed88", ["isHedges"]],
  ["02x03y56dea9", ["isHoneycomb"]],
  ["02x03y65c8a1", ["isHooks"]],
  ["02x03y44eda9", ["isKites"]],
  ["01x03y7cb", ["isLadder"]],
  ["02x04y56dedaa1", ["isLanterns"]],
  ["01x03y333", ["isLines"]],
  ["02x03y65cca9", ["isLinks"]],
  ["03x02y635a39", ["isLinks"]],
  ["03x04y3565caca5a39", ["isLoops"]],
  ["03x04y635a5c69ca39", ["isLoops"]],
  ["01x03y7fb", ["isMesh"]],
  ["02x03y77debb", ["isPanes"]],
  ["03x03y444c8ca39", ["isParallel"]],
  ["01x03y483", ["isParquet"]],
  ["01x04y4848", ["isPickets"]],
  ["01x03y37b", ["isRailway"]],
  ["02x03y3356a9", ["isRivers"]],
  ["02x03y56a933", ["isRivers"]],
  ["02x03y2569a1", ["isSBends"]],
  ["02x05y65c8a54ca9", ["isScrolls"]],
  ["03x03y35669ca39", ["isSnake"]],
  ["04x04y335665ccca9ca339", ["isSnake"]],
  ["06x04y33563365cc65ca9a9ca33339", ["isSnake"]],
  ["02x03y255ab3", ["isSprouts"]],
  ["02x04y251a1629", ["isStairs"]],
  ["02x03y44cca9", ["isStaples"]],
  ["02x03y2156a9", ["isStreams"]],
  ["05x03y65635c8c4ca39a9", ["isSwirl"]],
  ["02x03y52a529", ["isSwitchbacks"]],
  ["04x03y65658a983123", ["isSwitchbacks"]],
  ["04x02y14272b18", ["isTees"]],
  ["02x06y251e1e2d2d1a", ["isThicket"]],
  ["02x04y44eded88", ["isThistles"]],
  ["02x03y251a33", ["isTracks"]],
  ["02x03y252d3b", ["isVines"]],
  ["03x02y2543bb", ["isVines"]],
  ["02x03y255aa1", ["isWaterfalls"]],
  ["04x03y4635ca5ca398", ["isWhirl"]],
  ["02x03y65eda9", ["isWindows"]],
  ["03x03y210610a31", []],
  ["03x04y563cc09a3231", []],
  ["04x03y004061a5a339", []],
];

describe(PatternAttributesService, () => {
  let attributesService: AttributesService;
  let patterns: readonly AttributeKey[];

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      PatternAttributesService,
      {
        imports: [AttributesModule, CodeModule, DiscoveryModule, MatrixModule],
      },
    );
    attributesService = module.get(AttributesService, { strict: false });
    patterns = instance.definitions().map(({ metadata }) => metadata.key);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PatternAttributesService);

    expect(instance).toBeInstanceOf(PatternAttributesService);
  });

  it.each(SAMPLE)("sorts %s into %j and nothing else", (code, expected) => {
    const attributes = attributesService.compute(code);

    expect(patterns.filter((key) => attributes[key] === true)).toStrictEqual(
      expected,
    );
  });

  it("samples every pattern", () => {
    const sampled = new Set(SAMPLE.flatMap(([, expected]) => expected));

    expect([...sampled].toSorted()).toStrictEqual(patterns.toSorted());
  });

  it("describes each pattern by what it looks like", () => {
    for (const { metadata } of new PatternAttributesService().definitions()) {
      expect(metadata.description).not.toMatch(/^whether\b/iu);
    }
  });

  it("files every definition as a pattern", () => {
    for (const { metadata } of new PatternAttributesService().definitions()) {
      expect(metadata).toMatchObject({
        field: "pattern",
        valueType: "boolean",
      });
    }
  });
});
