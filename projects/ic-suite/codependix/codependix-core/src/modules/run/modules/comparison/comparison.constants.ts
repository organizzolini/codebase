import type { MeasuredEdge, MeasuredNode } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Printed when two refs have the same dependencies. */
export const NOTHING_CHANGED = "No dependencies changed.\n";

/** Orders nodes by name, then by declaring file. */
export const compareNodes = (
  first: MeasuredNode,
  second: MeasuredNode,
): number =>
  first.name.localeCompare(second.name) ||
  (first.file ?? "").localeCompare(second.file ?? "");

/** Orders edges by source, then by target. */
export const compareEdges = (
  first: Pick<MeasuredEdge, "source" | "target">,
  second: Pick<MeasuredEdge, "source" | "target">,
): number =>
  compareNodes(first.source, second.source) ||
  compareNodes(first.target, second.target);

/** A node's identity: its name, within the file declaring it. */
export const identifyNode = ({ file, name }: MeasuredNode): string =>
  file === undefined ? name : `${file}#${name}`;
