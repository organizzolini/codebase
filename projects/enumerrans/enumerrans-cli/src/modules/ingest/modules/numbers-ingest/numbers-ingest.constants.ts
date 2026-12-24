import type {
  ChunkTable,
  EdgeRow,
  NumberRow,
  NumberTagRow,
} from "./numbers-ingest.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `numbers` table, which the edges reference. */
export const NUMBERS_TABLE: ChunkTable<NumberRow> = {
  columns: [
    ["abundancy", "double precision", "abundancy"],
    ["abundancy_denominator", "bigint", "abundancyDenominator"],
    ["abundancy_numerator", "bigint", "abundancyNumerator"],
    ["aliquot_length", "smallint", "aliquotLength"],
    ["aliquot_sum", "bigint", "aliquotSum"],
    ["bi_unitary_divisor_sum", "bigint", "biUnitaryDivisorSum"],
    ["divisor_count", "smallint", "divisorCount"],
    ["divisor_sum", "bigint", "divisorSum"],
    ["infinitary_divisor_sum", "bigint", "infinitaryDivisorSum"],
    ["quasi_aliquot_length", "smallint", "quasiAliquotLength"],
    ["quasi_aliquot_sum", "bigint", "quasiAliquotSum"],
    ["unitary_aliquot_sum", "bigint", "unitaryAliquotSum"],
    ["unitary_divisor_count", "smallint", "unitaryDivisorCount"],
    ["unitary_divisor_sum", "bigint", "unitaryDivisorSum"],
    ["value", "bigint", "value"],
  ],
  key: ["value"],
  name: "numbers",
  rangeColumn: "value",
};

/** The tags each number carries. */
export const NUMBER_TAGS_TABLE: ChunkTable<NumberTagRow> = {
  columns: [
    ["value", "bigint", "value"],
    ["tag_id", "uuid", "tagId"],
  ],
  key: ["value", "tag_id"],
  name: "number_tags",
  rangeColumn: "value",
};

/** Divisor edges, each in its target's chunk. */
export const DIVISOR_EDGES_TABLE: ChunkTable<EdgeRow> = {
  columns: [
    ["source", "bigint", "source"],
    ["target", "bigint", "target"],
  ],
  key: ["source", "target"],
  name: "divisor_edges",
  rangeColumn: "target",
};

/** Sequence edges, each in its source's chunk. */
export const ALIQUOT_EDGES_TABLE: ChunkTable<EdgeRow> = {
  columns: [
    ["kind", "text", "kind"],
    ["source", "bigint", "source"],
    ["target", "bigint", "target"],
  ],
  key: ["kind", "source"],
  name: "aliquot_edges",
  rangeColumn: "source",
};
