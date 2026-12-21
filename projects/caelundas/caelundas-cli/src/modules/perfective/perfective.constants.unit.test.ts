import { describe, expect, it } from "vitest";

import { ingressBodies, retrogradeBodies } from "./perfective.constants";

describe("perfective constants", () => {
  it("tracks ingresses for the 29 physical bodies and 60 active points", () => {
    expect(ingressBodies).toHaveLength(89);
    expect(new Set(ingressBodies).size).toBe(89);
    expect(ingressBodies).toContain("galactic center");
    expect(ingressBodies).toContain("mars north node");
    expect(ingressBodies).toContain("earth aphelion");
    expect(ingressBodies).not.toContain("south lunar node");
    expect(ingressBodies).not.toContain("lunar perigee");
  });

  it("keeps retrogrades to the 27 physical bodies that station", () => {
    expect(retrogradeBodies).toHaveLength(27);
    expect(retrogradeBodies).not.toContain("galactic center");
    expect(retrogradeBodies).not.toContain("mars north node");
  });
});
