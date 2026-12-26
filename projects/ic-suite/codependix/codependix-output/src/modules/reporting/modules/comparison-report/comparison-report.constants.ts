import type { ComparedGraph, MeasuredNode } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** A test file's path from its project's root, in TypeScript or Python. */
export const TEST_FILE =
  /(?:^|\/)(?:testing|tests)\/|\.test\.tsx?$|(?:^|\/)(?:test_[^/]*|[^/]*_test|conftest)\.py$/;

/** The graphs in report order, and their node nouns. */
export const GRAPH_TITLES = [
  ["nxProjects", "Nx projects"],
  ["nestjsModules", "NestJS modules"],
  ["fileImports", "files"],
] as const;

/** Counts of nothing are left out, as is an empty line. */
export const describeCounts = (
  title: string,
  counts: readonly (readonly [number, string])[],
): string[] => {
  const moved = counts
    .filter(([count]) => count > 0)
    .map(([count, word]) => `${String(count)} ${word}`);

  return moved.length === 0 ? [] : [`**${title}:** ${moved.join(" · ")}`];
};

/** The project a file belongs to. */
export const ownerOf = ({ project }: MeasuredNode): string => project ?? "";

/** A file's path from its project's root. */
export const fromRoot = (file: string, root: string | undefined): string =>
  root !== undefined && file.startsWith(`${root}/`)
    ? file.slice(root.length + 1)
    : file;

/** The fewest last path parts that no other file ends in. */
export const shortestEnding = (
  files: readonly string[],
  file: string,
): string => {
  const parts = file.split("/");
  const endings = parts.map((_part, index) =>
    parts.slice(-index - 1).join("/"),
  );
  const unique = endings.find(
    (ending) =>
      files.filter((held) => held === ending || held.endsWith(`/${ending}`))
        .length <= 1,
  );

  return unique ?? file;
};

/** A node's project and name, which two files can share. */
export const identifyDeclaration = ({ name, project }: MeasuredNode): string =>
  JSON.stringify([project, name]);

/** Each module name its project declares in more than one changed file. */
export const findRepeated = ({
  created,
  cycles,
  deleted,
}: ComparedGraph): ReadonlySet<string> => {
  const nodes = [
    ...[...created, ...deleted].flatMap(({ source, target }) => [
      source,
      target,
    ]),
    ...[...cycles.created, ...cycles.deleted].flat(),
    ...cycles.changed.flatMap(({ left, members }) => [...left, ...members]),
  ];
  const files = new Map<string, Set<string | undefined>>();

  for (const node of nodes) {
    const key = identifyDeclaration(node);
    files.set(key, (files.get(key) ?? new Set()).add(node.file));
  }

  return new Set(
    [...files].filter(([, held]) => held.size > 1).map(([key]) => key),
  );
};
