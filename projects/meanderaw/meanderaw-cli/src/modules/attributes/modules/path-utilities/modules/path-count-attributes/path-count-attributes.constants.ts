import type { PathCount } from "./path-count-attributes.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every count read by following the ink, which `PathCountAttributesService` measures. */
export const PATH_COUNTS = [
  {
    description:
      "The zeroth Betti number of one repeat's ink read as a graph over the cyclic band: how many connected components it falls into, each isolated dot counting as a component of its own.",
    formula: String.raw`b_0 = \left|\text{components}(G)\right|`,
    key: "bettiNumber0Count",
    name: "Betti Number 0 Count",
  },
  {
    description:
      "The first Betti number of one repeat's ink read as a graph over the cyclic band: how many independent closed loops it holds, including loops that close only across the tile boundary.",
    formula: String.raw`b_1 = |E| - |V| + b_0`,
    key: "bettiNumber1Count",
    name: "Betti Number 1 Count",
  },
  {
    description:
      "The number of points where the ink terminates — vertices of degree one in the repeat graph over the cyclic band. A single-column point wrapping onto itself leaves both ways, so it is no free end.",
    formula: String.raw`\left|\{\, v \in V : \deg(v) = 1 \,\}\right|`,
    key: "freeEndCount",
    name: "Free End Count",
  },
  {
    description:
      "The number of separate runs of ink on the last row, the row against the band's bottom border rule: inked points grouped by the edges joining them along that row, wrapping across the tile boundary.",
    formula: String.raw`\left|\text{runs}(\text{row}_{r-1})\right|`,
    key: "bottomBorderTouchCount",
    name: "Bottom Border Touch Count",
  },
  {
    description:
      "The number of separate runs of ink on the first row, the row against the band's top border rule: inked points grouped by the edges joining them along that row, wrapping across the tile boundary.",
    formula: String.raw`\left|\text{runs}(\text{row}_0)\right|`,
    key: "topBorderTouchCount",
    name: "Top Border Touch Count",
  },
  {
    description:
      "The number of times the ink switches handedness along a strand: consecutive turns, straight steps skipped, where a left turn follows a right turn or a right follows a left. A closed strand also compares its last turn with its first.",
    formula: String.raw`\sum_{s} \left|\{\, i : \sigma_i(s) \neq \sigma_{i+1}(s) \,\}\right|`,
    key: "inflectionCount",
    name: "Inflection Count",
  },
  {
    description:
      "The length of the longest run of consecutive same-handed turns along any strand, straight steps skipped — how far the ink winds one way before it turns the other. A closed strand that only ever turns one way scores all of its turns.",
    formula: String.raw`\max_{s} \max \left\{\, k : \sigma_i(s) = \dots = \sigma_{i+k-1}(s) \,\right\}`,
    key: "maxMonotonicTurnLength",
    name: "Max Monotonic Turn Length",
  },
  {
    description:
      "The number of hairpin U-turns at the tightest possible width: two turns of the same hand at the two ends of a single edge, which reverses the ink's heading across one grid unit. A unit square loop holds four.",
    formula: String.raw`\sum_{s} \left|\{\, i : \tau_i(s) = \tau_{i+1}(s) \neq 0 \,\}\right|`,
    key: "tightestTurnCount",
    name: "Tightest Turn Count",
  },
  {
    description:
      "The number of quarter turns, left or right, the ink makes along every strand — maximal runs through points of degree two in the repeat graph over the cyclic band. Junctions and free ends end a strand and are not turns.",
    formula: String.raw`\sum_{s \in \text{strands}} \left|\{\, t \in \tau(s) : t \neq 0 \,\}\right|`,
    key: "totalTurnCount",
    name: "Total Turn Count",
  },
  {
    description:
      "How many connected components the tile boundary merges: components of the repeat read as a lone tile minus components of the same repeat read as a cyclic band.",
    formula: String.raw`b_0(G_{\text{tile}}) - b_0(G_{\text{band}})`,
    key: "tileCrossingComponentDeltaCount",
    name: "Tile Crossing Component Delta Count",
  },
  {
    description:
      "The number of edges that cross the tile boundary — the join where the tile's last column meets its first when the Code is read as a repeating band. Nonzero exactly when the ink crosses the tile boundary at all.",
    formula: String.raw`|E_{\text{band}}| - |E_{\text{tile}}|`,
    key: "tileCrossingCount",
    name: "Tile Crossing Count",
  },
  {
    description:
      "How many independent loops close only by crossing the tile boundary: loops of the repeat read as a cyclic band minus loops of the same repeat read as a lone tile.",
    formula: String.raw`b_1(G_{\text{band}}) - b_1(G_{\text{tile}})`,
    key: "tileCrossingCycleCount",
    name: "Tile Crossing Cycle Count",
  },
  {
    description:
      "How many connected components run the length of the band, each joined to its own copy in the next repeat. Two repeats side by side hold such a component once and any other component twice.",
    formula: String.raw`2\,b_0(G_{\text{band}}) - b_0(G_{\text{two repeats}})`,
    key: "runningPieceCount",
    name: "Running Piece Count",
  },
] as const satisfies readonly PathCount[];
