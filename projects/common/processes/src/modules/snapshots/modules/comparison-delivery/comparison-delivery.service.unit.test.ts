import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonDeliveryService } from "./comparison-delivery.service";

import type { CapturedOutput } from "@codebase/testing";

describe(ComparisonDeliveryService, () => {
  let service: ComparisonDeliveryService;
  let output: CapturedOutput;
  let directory: string;

  beforeEach(async () => {
    output = captureOutput();
    directory = mkdtempSync(path.join(tmpdir(), "comparison-delivery-"));
    const { instance } = await buildTestingModule(ComparisonDeliveryService);
    service = instance;
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  /** Delivers a comparison rendered as `markdown`. */
  async function deliver(
    markdown: string | undefined,
    file: string | undefined,
    maximumCharacters?: number,
  ): Promise<void> {
    await service.deliver({
      destination: { maximumCharacters, output: file },
      markdown,
      nothingChanged: "Nothing moved.\n",
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonDeliveryService);

    expect(instance).toBeInstanceOf(ComparisonDeliveryService);
  });

  it.each([
    ["report", "report\n"],
    ["", "Nothing moved.\n"],
  ])("prints %j as %j", async (markdown, printed) => {
    await deliver(markdown, undefined);

    expect(output.stdout()).toBe(printed);
  });

  it.each([
    ["report", "report\n"],
    ["", ""],
  ])("writes %j to the output file as %j", async (markdown, written) => {
    const file = path.join(directory, "comparison.md");

    await deliver(markdown, file);

    expect(readFileSync(file, "utf8")).toBe(written);
    expect(output.stdout()).toBe("");
  });

  it.each([{ named: false }, { named: true }])(
    "fails a limit too small for any of it, writing nothing (file: $named)",
    async ({ named }) => {
      const file = path.join(directory, "comparison.md");

      await expect(
        deliver(undefined, named ? file : undefined, 1),
      ).rejects.toThrow("--maximum-characters 1 is too small");
      expect(output.stdout()).toBe("");
      expect(existsSync(file)).toBe(false);
    },
  );

  it.each([{ named: false }, { named: true }])(
    "says no project is affected, leaving an empty report (file: $named)",
    async ({ named }) => {
      const file = path.join(directory, "comparison.md");

      await service.deliverNothing({
        maximumCharacters: undefined,
        output: named ? file : undefined,
      });

      expect(existsSync(file)).toBe(named);
      expect(output.stdout()).toBe("No affected projects to compare.\n");
    },
  );

  it.each([
    [undefined, undefined],
    ["500", 500],
    [500, 500],
  ])("reads %j as the most characters %j", (maximumCharacters, expected) => {
    expect(service.readDestination({ maximumCharacters })).toStrictEqual({
      maximumCharacters: expected,
      output: undefined,
    });
  });

  it.each(["many", "0", "1.5", "", 0])(
    "refuses %j as the most characters",
    (maximumCharacters) => {
      expect(() => service.readDestination({ maximumCharacters })).toThrow(
        `--maximum-characters takes a whole number above zero, not "${String(maximumCharacters)}".`,
      );
    },
  );

  it("refuses an output file in a folder that does not exist", () => {
    expect(() =>
      service.readDestination({ output: "/no-such-folder/comparison.md" }),
    ).toThrow("--output is in a folder that does not exist: /no-such-folder");
  });
});
