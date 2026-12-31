import { describe, expect, it } from "vitest";

import { eventType, named, none, renamed } from "./attribute-map.utilities";

describe("attribute map utilities", () => {
  it("maps a raw tag to a type of event", () => {
    expect(eventType("Ingress", "Sign")).toStrictEqual({
      Ingress: [["Event Type", "Sign"]],
    });
  });

  it("adds what a type of event implies", () => {
    expect(
      eventType("Twilight", "Terrestrial", [["Body", "Earth"]]),
    ).toStrictEqual({
      Twilight: [
        ["Event Type", "Terrestrial"],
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
