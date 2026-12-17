import type { AskedLinks } from "./calendar-follow.types";

// 🔐 Private Constants

// 🔑 Public Constants

// What the last load of the landing page, a visit and not a preload, read: a change to the link that leaves it the same, such as one to the backdrop's `skyfield.*` keys, has nothing for the loader to reload.
export const loadedKeys = { current: "" };

// The links asked for and the loader run in progress, so a link that arrives while a load runs, which the router hands the running load's answer to, is read by that load before it returns.
export const askedLinks: AskedLinks = {
  count: 0,
  link: undefined,
  reading: undefined,
  run: undefined,
};
