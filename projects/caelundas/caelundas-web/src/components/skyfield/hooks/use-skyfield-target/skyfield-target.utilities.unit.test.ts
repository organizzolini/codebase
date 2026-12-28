import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldTargetLinks } from "./hooks/use-skyfield-target-links/use-skyfield-target-links";
import { parseSkyfieldTarget } from "./skyfield-target.utilities";

const { formatSkyfieldTarget } = renderHook(() => useSkyfieldTargetLinks())
  .result.current;

describe("skyfield-target.utilities", () => {
  describe(parseSkyfieldTarget, () => {
    it.each([
      "body:mars",
      "sign:leo",
      "constellation:ursa_major",
      "star:32349",
      "aspect:trine:mars:venus",
      "aspect:grand_trine:jupiter:mars:venus",
      "aspect:3_body:jupiter:mars:venus",
      "eclipse:solar",
      "eclipse:lunar",
      "division:beltane",
      "division:spring",
      "season:spring",
      "apsis:perihelion",
      "apsis:aphelion",
      "sky:whole",
    ])("round-trips %s", (value) => {
      const target = parseSkyfieldTarget(value);

      expect(target && formatSkyfieldTarget(target)).toBe(value);
    });

    it("orders an aspect's bodies", () => {
      expect(parseSkyfieldTarget("aspect:trine:venus:mars")).toStrictEqual({
        bodySlugs: ["mars", "venus"],
        kind: "aspect",
        slug: "trine",
      });
    });

    it.each([
      undefined,
      90,
      "",
      "body:",
      "body:vulcan",
      "body:mars:venus",
      "star:0",
      "star:abc",
      "star:1.5",
      "aspect:trine:mars",
      "aspect:trine:mars:mars",
      "aspect:trine:jupiter:mars:venus",
      "aspect:grand_trine:mars:venus",
      "aspect:grand_trine:mars:venus:vulcan",
      "aspect:vibes:mars:venus",
      "season:beltane",
      "planet:mars",
    ])("rejects %s", (value) => {
      expect(parseSkyfieldTarget(value)).toBeUndefined();
    });
  });
});
