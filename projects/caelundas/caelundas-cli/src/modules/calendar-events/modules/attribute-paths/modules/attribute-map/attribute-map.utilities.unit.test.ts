import { describe, expect, it } from "vitest";

import { eventSubtype, named, none, renamed } from "./attribute-map.utilities";

describe("attribute map utilities", () => {
  it("maps raw tags to a kind of event", () => {
    expect(eventSubtype({ Ingress: "Sign Transit" })).toStrictEqual({
      Ingress: [["Event Subtype", "Sign Transit"]],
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
    expect(renamed("Station", { Direct: "Stations Prograde" })).toStrictEqual({
      Direct: [["Station", "Stations Prograde"]],
    });
  });
});
