import type { MeasuredNode } from "@codependix/interface";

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

/** A node's identity: its name, within the file declaring it. */
export const identifyNode = ({ file, name }: MeasuredNode): string =>
  file === undefined ? name : `${file}#${name}`;
