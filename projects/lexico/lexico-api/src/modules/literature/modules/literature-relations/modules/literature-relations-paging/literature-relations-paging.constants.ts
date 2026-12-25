import type { PartitionCounts } from "../../../../literature.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A parent with no children counts nothing. */
export const EMPTY_PARTITION_COUNTS: PartitionCounts = {
  beforeCount: 0,
  throughCount: 0,
  totalCount: 0,
  windowCount: 0,
};
