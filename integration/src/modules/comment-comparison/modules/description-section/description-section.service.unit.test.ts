import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DescriptionSectionService } from "./description-section.service";

import type { ExecutionResult } from "@codebase/processes";

const READ = "gh api repos/{owner}/{repo}/pulls/7";
const WRITE = "gh api --method PATCH repos/{owner}/{repo}/pulls/7 --input -";
const START = "<!-- codometer-changes:start -->";
const END = "<!-- codometer-changes:end -->";
const SECTION = `${START}\n## ⏲️ Codometer\n\nold\n${END}`;

describe(DescriptionSectionService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DescriptionSectionService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(DescriptionSectionService);
  });

  /** Removes the section from a scripted description. */
  const remove = async (
    read: Partial<ExecutionResult>,
    write: Partial<ExecutionResult> = {},
  ): Promise<{
    outcome: ReturnType<DescriptionSectionService["remove"]>;
    written: string[];
  }> => {
    const { fake, module } = await buildProcessesTestingModule(
      DescriptionSectionService,
    );
    const service = await module.resolve(DescriptionSectionService);

    fake.script([READ], read);
    fake.script([WRITE], write);

    const outcome = service.remove("7", "codometer");
    const written = fake.calls
      .filter(({ command }) => command.includes("PATCH"))
      .map(({ options }) => String(options?.input));

    return { outcome, written };
  };

  const described = (body: null | string): Partial<ExecutionResult> =>
    succeeded(JSON.stringify({ body }));

  it.each([
    [
      "between other text",
      `## Summary\n\nProse.\n\n${SECTION}\n\n## Testing\n\n  kept  \n`,
      "## Summary\n\nProse.\n\n## Testing\n\n  kept  \n",
    ],
    ["at the end", `## Summary\n\n${SECTION}\n`, "## Summary\n"],
    ["at the very end", `## Summary\n\n${SECTION}`, "## Summary"],
    ["at the start", `${SECTION}\n\nProse.`, "Prose."],
    ["on its own", `${SECTION}\n`, ""],
    [
      "with the line endings GitHub's editor saves",
      `Before.\r\n\r\n${SECTION.replaceAll("\n", "\r\n")}\r\n\r\nAfter.\r\n`,
      "Before.\r\n\r\nAfter.\r\n",
    ],
    [
      "every time it is there",
      `A.\n\n${SECTION}\n\nB.\n\n${SECTION}\n`,
      "A.\n\nB.\n",
    ],
    ["twice in a row", `A.\n\n${SECTION}\n\n${SECTION}\n\nB.`, "A.\n\nB."],
    [
      "and keeps what follows a stray start marker",
      `${START}\n\nAuthor's text.\n\n${SECTION}\n`,
      `${START}\n\nAuthor's text.\n`,
    ],
    [
      "but not the one quoted in a fence",
      `\`\`\`md\n${SECTION}\n\`\`\`\n\n${SECTION}\n`,
      `\`\`\`md\n${SECTION}\n\`\`\`\n`,
    ],
  ])("removes the section %s", async (_where, body, expected) => {
    expect.hasAssertions();

    const { outcome, written } = await remove(described(body));

    expect(written).toStrictEqual([JSON.stringify({ body: expected })]);
    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: ["🧹 Removed the old codometer section from the description."],
    });
  });

  it.each([
    ["no section", "## Summary\n"],
    ["a section in a fence", `~~~~\n${SECTION}\n~~~~\n`],
    ["a section in a fence left open", `\`\`\`\n${SECTION}\n`],
    [
      "a start marker whose end is in a fence",
      `${START}\n\nText.\n\n\`\`\`\n${END}\n\`\`\`\n`,
    ],
    ["a section only quoted", `The markers are \`${START}\` and \`${END}\`.`],
    ["another tool's section", SECTION.replaceAll("codometer", "codependix")],
    ["no description", null],
  ])("writes nothing for %s", async (_case, body) => {
    expect.hasAssertions();

    const { outcome, written } = await remove(described(body));

    expect(written).toStrictEqual([]);
    expect(outcome).toStrictEqual({ exitCode: 0, lines: [] });
  });

  it.each([403, 404])(
    "only warns when reading or writing is refused with %i",
    async (status) => {
      expect.hasAssertions();

      const refusal = failed(`gh: refused (HTTP ${String(status)})`, 1);
      const reading = await remove(refusal);
      const writing = await remove(described(SECTION), refusal);

      for (const { outcome } of [reading, writing]) {
        expect(outcome).toStrictEqual({
          exitCode: 0,
          lines: [
            `::warning::Could not remove the old codometer section from the description: gh: refused (HTTP ${String(status)})`,
          ],
        });
      }
    },
  );

  it.each([
    "gh: boom (HTTP 500)",
    "gh: API rate limit exceeded for installation (HTTP 403)",
    "gh: You have exceeded a secondary rate limit (HTTP 403)",
  ])("fails on any other failure to read or write: %s", async (reason) => {
    expect.hasAssertions();

    const failure = failed(reason, 1);
    const reading = await remove(failure);
    const writing = await remove(described(SECTION), failure);

    for (const { outcome } of [reading, writing]) {
      expect(outcome).toStrictEqual({
        exitCode: 1,
        lines: [
          `❌ Removing the old codometer section from the description failed: ${reason}`,
        ],
      });
    }
  });
});
