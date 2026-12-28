import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import {
  FRONT_MATTER_PATTERN,
  LINK_PATTERN,
  MAXIMUM_BODY_LINES,
  MAXIMUM_DESCRIPTION_LENGTH,
  MAXIMUM_NAME_LENGTH,
} from "./shipped-skills.constants";

import type { ShippedSkill } from "./shipped-skills.types";

// 🌎 Public Functions

/**
 * Checks that every skill in a directory works once installed. The skills
 * tool silently skips a skill missing a name or a description.
 */
export function describeShippedSkills(skillsDirectory: string): void {
  const shippedSkills = readShippedSkills(skillsDirectory);

  describe("shipped skills", () => {
    it("ships at least one skill", () => {
      expect(shippedSkills).not.toHaveLength(0);
    });

    describe.each(shippedSkills)("$directory", (skill: ShippedSkill) => {
      it("declares a name and a description", () => {
        expect(skill.name).toBeTypeOf("string");
        expect(skill.description).toBeTypeOf("string");
        expect(skill.name).not.toBe("");
        expect(skill.description).not.toBe("");
      });

      it("declares a name matching its directory", () => {
        expect(skill.name).toBe(skill.directory);
      });

      it("keeps its name and description within the documented caps", () => {
        expect(String(skill.name).length).toBeLessThanOrEqual(
          MAXIMUM_NAME_LENGTH,
        );
        expect(String(skill.description).length).toBeLessThanOrEqual(
          MAXIMUM_DESCRIPTION_LENGTH,
        );
      });

      it("keeps its body within the documented cap", () => {
        expect(skill.body.split("\n").length).toBeLessThanOrEqual(
          MAXIMUM_BODY_LINES,
        );
      });

      it("links only to files inside its own directory", () => {
        expect(findBrokenLinks(skill)).toStrictEqual([]);
      });
    });
  });
}

/**
 * Names each link an installed copy could not follow. A skill is copied
 * alone, so a link leaving its directory dangles there.
 */
export function findBrokenLinks(
  skill: Pick<ShippedSkill, "body" | "root">,
): string[] {
  return [...skill.body.matchAll(LINK_PATTERN)]
    .map(([, target = ""]) => target)
    .filter((target) => !target.startsWith("http") && !target.startsWith("#"))
    .flatMap((target) => {
      const [relativePath = ""] = target.split("#");
      const resolved = path.resolve(skill.root, relativePath);

      if (path.relative(skill.root, resolved).startsWith("..")) {
        return [`${target} escapes the skill directory`];
      }

      return existsSync(resolved) ? [] : [`${target} does not exist`];
    });
}

/** Reads every skill from disk, so none can go untested. */
export function readShippedSkills(skillsDirectory: string): ShippedSkill[] {
  return readdirSync(skillsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const root = path.join(skillsDirectory, entry.name);
      const contents = readFileSync(path.join(root, "SKILL.md"), "utf8");
      const frontMatter: unknown = parse(
        FRONT_MATTER_PATTERN.exec(contents)?.[1] ?? "",
      );
      const fields = isRecord(frontMatter) ? frontMatter : {};

      return {
        body: contents.replace(FRONT_MATTER_PATTERN, ""),
        description: fields["description"],
        directory: entry.name,
        name: fields["name"],
        root,
      };
    });
}

// 🔏 Private Functions

/** Narrows parsed front matter without asserting its shape. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
