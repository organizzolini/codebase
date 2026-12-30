import {
  allOf,
  atLeast,
  difference,
  equals,
  quotient,
  sum,
} from "../../../../attribute-expressions.utilities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Ink with no bare dot, fork or cross: every piece is one stroke. */
export const STRANDS = allOf(
  atLeast("edgeCount", 1),
  equals("dotCount", 0),
  equals("forkCount", 0),
  equals("crossCount", 0),
);

/** Strokes that all have two ends. */
export const OPEN_STRANDS = allOf(STRANDS, equals("bettiNumber1Count", 0));

/** Strokes that all close on themselves or run on forever. */
export const CLOSED_STRANDS = allOf(STRANDS, equals("freeEndCount", 0));

/** Closed or endless strokes beside open ones, no row a straight line. */
export const MIXED_STRANDS = allOf(
  STRANDS,
  atLeast("bettiNumber1Count", 1),
  atLeast("freeEndCount", 1),
  atLeast("northEdgeCount", 1),
  atLeast("totalTurnCount", 1),
  atLeast(difference("unitColumns", "longestHorizontalRunLength"), 1),
);

/** Ink that forks, with no bare dot or cross. */
export const JUNCTIONS = allOf(
  atLeast("forkCount", 1),
  equals("dotCount", 0),
  equals("crossCount", 0),
);

/** Forking ink that is all one piece. */
export const FORKED_PIECE = allOf(JUNCTIONS, equals("bettiNumber0Count", 1));

/** Forking ink with no loose end. */
export const WEB = allOf(JUNCTIONS, equals("freeEndCount", 0));

/** Unbroken horizontal lines joined by uprights alone. */
export const RAILS = allOf(
  WEB,
  equals("cornerCount", 0),
  equals("eastForkCount", 0),
  equals("westForkCount", 0),
);

/** Uprights in a band of bars and U shapes: one a bar, two a U. */
export const UPRIGHTS = sum("bettiNumber0Count", quotient("totalTurnCount", 2));
