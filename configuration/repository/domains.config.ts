import fs from "node:fs";
import path from "node:path";

const workspaceRoot = path.resolve(import.meta.dirname, "../..");

/** The folder under `projects/` that belongs to no domain. */
const SHARED_FOLDER = "common";

/**
 * Each domain's tag, one per folder grouping projects under `projects/`.
 * The deeper `ic-suite` toolchains do not match.
 */
function findDomainTags(): string[] {
  const domainTags = new Set<string>();
  const files = fs.globSync("projects/*/*/project.json", {
    cwd: workspaceRoot,
  });

  for (const file of files) {
    const folder = path.basename(path.dirname(path.dirname(file)));
    if (folder === SHARED_FOLDER) {
      continue;
    }

    const domainTag = `domain:${folder}`;
    const project = JSON.parse(
      fs.readFileSync(path.join(workspaceRoot, file), "utf8"),
    ) as { tags?: string[] };

    if (project.tags?.includes(domainTag) !== true) {
      throw new Error(
        `${file} must carry the "${domainTag}" tag, or no boundary rule isolates it.`,
      );
    }
    domainTags.add(domainTag);
  }

  return [...domainTags];
}

const domainTags = findDomainTags();

/** Every domain's tag beside the tags of the domains it may not import. */
export const ISOLATED_DOMAINS = domainTags.map((domainTag) => ({
  domainTag,
  otherDomainTags: domainTags.filter((tag) => tag !== domainTag),
}));
