import { describe, expect, it } from "vitest";

import { kind, named, none, renamed } from "./attribute-map.utilities";

describe("attribute map utilities", () => {
  it("maps a raw tag to a kind of event", () => {
    expect(kind("Ingress", "Sign")).toStrictEqual({
      Ingress: [["Kind", "Sign"]],
    });
  });

  it("adds what a kind of event implies", () => {
    expect(kind("Twilight", "Terrestrial", [["Body", "Earth"]])).toStrictEqual({
      Twilight: [
        ["Kind", "Terrestrial"],
        ["Body", "Earth"],
      ],
    });
  });

  it("maps names to the values of a field", () => {
    expect(named("Sign", ["Aries"])).toStrictEqual({
      Aries: [["Sign", "Aries"]],
    });
  });

  it("maps raw tags to nothing", () => {
    expect(none(["Astronomy"])).toStrictEqual({ Astronomy: [] });
  });

  it("maps raw tags to renamed values of a field", () => {
    expect(renamed("Direction", { Direct: "Prograde" })).toStrictEqual({
      Direct: [["Direction", "Prograde"]],
    });
  });
});
