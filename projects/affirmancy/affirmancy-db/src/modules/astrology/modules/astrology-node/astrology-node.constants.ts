import type { SubjectSeed } from "../../../subject/subject.types";

/** The two nodes; `subjects.py` defines them outside its `SUBJECTS` list. */
export const ASTROLOGY_NODE_SEEDS: readonly SubjectSeed[] = [
  { name: "North Node", rank: 1, slug: "north-node" },
  { name: "South Node", rank: 2, slug: "south-node" },
];
