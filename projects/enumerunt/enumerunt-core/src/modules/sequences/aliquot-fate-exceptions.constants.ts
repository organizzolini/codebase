import type { FateException } from "./sequences.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Known fates the default caps cannot reach by computation. */
export const ALIQUOT_FATE_EXCEPTIONS: readonly FateException[] = [
  {
    computed: "unresolved",
    known: "terminates",
    source: "https://oeis.org/A098007",
    value: 840n,
  },
];
