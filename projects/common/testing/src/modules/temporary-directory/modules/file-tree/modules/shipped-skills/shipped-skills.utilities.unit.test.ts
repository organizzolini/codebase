import path from "node:path";

import { describe, expect, it } from "vitest";

import { makeDirectory } from "../../../../temporary-directory.utilities";
import { createFileTree, writeFileTree } from "../../file-tree.utilities";

import {
  describeShippedSkills,
  findBrokenLinks,
  readShippedSkills,
} from "./shipped-skills.utilities";

const skillsDirectory = makeDirectory("shipped-skills");

writeFileTree(skillsDirectory, {
  "sample-skill/references/guide.md": "# Guide",
  "sample-skill/SKILL.md":
    "---\nname: sample-skill\ndescription: Use for samples.\n---\n\n[Guide](references/guide.md#start)\n",
});

// A skill with just enough in it for every check of the helper to pass.
describeShippedSkills(skillsDirectory);

describe("shipped skills utilities", () => {
  describe(describeShippedSkills, () => {
    it("registers its checks against a skill that meets them", () => {
      expect.hasAssertions();
      expect(readShippedSkills(skillsDirectory)).toHaveLength(1);
    });
  });

  describe(readShippedSkills, () => {
    it("reads each skill directory's front matter and body, skipping loose files", () => {
      const root = createFileTree({
        "first/SKILL.md": "---\nname: first\ndescription: One.\n---\nBody",
        "README.md": "# Not a skill",
        "second/SKILL.md": "---\r\nname: second\r\n---\r\nBody",
      });

      expect(readShippedSkills(root)).toStrictEqual([
        {
          body: "\nBody",
          description: "One.",
          directory: "first",
          name: "first",
          root: path.join(root, "first"),
        },
        {
          body: "\r\nBody",
          description: undefined,
          directory: "second",
          name: "second",
          root: path.join(root, "second"),
        },
      ]);
    });

    it.each([
      ["no front matter", "Body"],
      ["front matter that is not a mapping", "---\njust text\n---\nBody"],
    ])("leaves the name and description undefined for %s", (_, contents) => {
      const root = createFileTree({ "broken/SKILL.md": contents });

      expect(readShippedSkills(root)).toMatchObject([
        { description: undefined, name: undefined },
      ]);
    });
  });

  describe(findBrokenLinks, () => {
    it("accepts web links, anchors, and files inside the skill", () => {
      const root = createFileTree({ "references/guide.md": "# Guide" });
      const body =
        "[a](https://example.com) [b](#start) [c](references/guide.md#start)";

      expect(findBrokenLinks({ body, root })).toStrictEqual([]);
    });

    it("names a link to a missing file", () => {
      const root = createFileTree({ "SKILL.md": "" });

      expect(
        findBrokenLinks({ body: "[a](references/none.md)", root }),
      ).toStrictEqual(["references/none.md does not exist"]);
    });

    it("names a link that leaves the skill, even for a file that exists", () => {
      const root = createFileTree({
        "first/SKILL.md": "",
        "second/SKILL.md": "",
      });

      expect(
        findBrokenLinks({
          body: "[a](../second/SKILL.md)",
          root: path.join(root, "first"),
        }),
      ).toStrictEqual(["../second/SKILL.md escapes the skill directory"]);
    });
  });
});
