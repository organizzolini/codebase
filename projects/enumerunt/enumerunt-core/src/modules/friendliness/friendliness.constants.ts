import type { RangeContext } from "../classify/classify.types";
import type { FriendlinessException } from "./friendliness.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Known friendliness the range cannot compute, from OEIS A074902 and A095739. */
export const FRIENDLINESS_KNOWN_RESULTS: readonly FriendlinessException[] = [
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 18n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 24n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 45n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 48n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 52n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 96n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 108n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 136n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 148n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 160n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 162n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 168n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 176n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 192n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 196n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 208n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 210n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 232n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 244n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 261n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 264n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 272n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 273n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 280n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 292n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 294n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 296n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 297n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 304n,
  },
  {
    computed: "unknown",
    known: "friendly",
    source: "https://oeis.org/A074902",
    value: 312n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 320n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 352n,
  },
  {
    computed: "unknown",
    known: "solitary",
    source: "https://oeis.org/A095739",
    value: 369n,
  },
];

/** Per range, counts of m sharing each abundancy; filled on first use. */
export const ABUNDANCY_COUNTS = new WeakMap<
  RangeContext,
  Map<string, number>
>();
