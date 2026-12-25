// 🔐 Private Constants

// 🔑 Public Constants

/** Abundancy buckets per whole. */
export const ABUNDANCY_BUCKETS_PER_WHOLE = 1024;

/** The bucket width of a key of many values. */
export const KEY_BUCKET_WIDTH = 4096;

/** Whole keys below this are buckets of their own. */
export const LOW_KEY_LIMIT = 16;

/** The numbers per range that splits one key. */
export const TIE_BUCKET_WIDTH = 65_536;
