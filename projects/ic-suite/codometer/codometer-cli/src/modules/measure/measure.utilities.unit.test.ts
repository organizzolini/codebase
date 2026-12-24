import { describe, expect, it } from "vitest";

import { withDefaultCommand } from "./measure.utilities";

describe(withDefaultCommand, () => {
  it("inserts measure ahead of a bare flag", () => {
    expect(withDefaultCommand(["--directory", "."])).toStrictEqual([
      "measure",
      "--directory",
      ".",
    ]);
  });

  it("inserts measure when no arguments were given", () => {
    expect(withDefaultCommand([])).toStrictEqual(["measure"]);
  });

  it("leaves an explicit measure invocation alone", () => {
    expect(withDefaultCommand(["measure", "--write"])).toStrictEqual([
      "measure",
      "--write",
    ]);
  });

  it("leaves an explicit compare invocation alone", () => {
    expect(
      withDefaultCommand(["compare", "--baseline", ".baseline"]),
    ).toStrictEqual(["compare", "--baseline", ".baseline"]);
  });

  it("knows no changes command, so reads the word as measure does any other", () => {
    expect(withDefaultCommand(["changes", "--base", "main"])).toStrictEqual([
      "measure",
      "changes",
      "--base",
      "main",
    ]);
  });

  it.each(["-h", "--help"])(
    "leaves a bare %s alone, so it lists every command",
    (flag) => {
      expect(withDefaultCommand([flag])).toStrictEqual([flag]);
    },
  );

  it("leaves the help command alone", () => {
    expect(withDefaultCommand(["help", "compare"])).toStrictEqual([
      "help",
      "compare",
    ]);
  });
});
