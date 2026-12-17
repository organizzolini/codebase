import { beforeEach, describe, expect, it } from "vitest";

import { askedLinks, loadedKeys } from "./calendar-loader.constants";
import { answerReload } from "./calendar-reload.utilities";

import type { LinkSearch } from "./calendar-follow.types";

const MARCH: LinkSearch = { layout: "month", "layout.date": "2026-03-01" };
const APRIL: LinkSearch = { layout: "month", "layout.date": "2026-04-01" };
const MARCH_ON_A_SKY: LinkSearch = { ...MARCH, "skyfield.lat": 51.5 };

describe(answerReload, () => {
  beforeEach(() => {
    loadedKeys.current = "";
    askedLinks.count = 0;
    askedLinks.link = undefined;
    askedLinks.run = undefined;
  });

  it("reloads for a link other than the one loaded", () => {
    answerReload(MARCH, { isPreload: false });
    loadedKeys.current = JSON.stringify({
      layout: "month",
      "layout.date": "2026-03-01",
    });

    expect(answerReload(APRIL, { isPreload: false })).toBe(true);
  });

  it("does not reload for a link with the key of the one loaded while nothing runs", () => {
    answerReload(MARCH, { isPreload: false });
    // Whatever the first answer, the load of March has left its key behind.
    loadedKeys.current = JSON.stringify({
      layout: "month",
      "layout.date": "2026-03-01",
    });

    expect(answerReload(MARCH_ON_A_SKY, { isPreload: false })).toBe(false);
  });

  it("reloads for any link while a load runs, so the router joins it", () => {
    loadedKeys.current = JSON.stringify({
      layout: "month",
      "layout.date": "2026-03-01",
    });
    askedLinks.run = {};

    expect(answerReload(MARCH_ON_A_SKY, { isPreload: false })).toBe(true);
  });

  it("records the link a navigation asked for", () => {
    answerReload(APRIL, { isPreload: false });

    expect(askedLinks.link?.search).toBe(APRIL);
    expect(askedLinks.count).toBe(1);
  });

  it("records no link for a preload", () => {
    answerReload(APRIL, { isPreload: true });

    expect(askedLinks.link).toBeUndefined();
    expect(askedLinks.count).toBe(0);
  });
});
