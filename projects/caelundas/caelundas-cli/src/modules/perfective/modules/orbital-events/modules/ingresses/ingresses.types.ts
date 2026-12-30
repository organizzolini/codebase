// 🏷️ Types
import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

/** The body, minute and ecliptic longitude of one ingress. */
export interface IngressArguments {
  body: Body;
  date: Moment;
  longitude: number;
}

/** One slice of the zodiac a body stayed in, between two minutes. */
export interface ZoneStay {
  end: Moment;
  /** Slices counted from 0° Aries. */
  index: number;
  start: Moment;
}
