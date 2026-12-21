// 🏷️ Types

/** A number's friendliness: friendly, solitary, or unknown. */
export type Friendliness = "friendly" | "solitary" | "unknown";

/** A known friendliness that replaces the computed one for one value. */
export interface FriendlinessException {
  computed: Friendliness;
  known: Friendliness;
  source: string;
  value: bigint;
}
