import { describe, expect, it } from "vitest";

import { normalizeAddress } from "./research.utilities";

describe(normalizeAddress, () => {
  it("drops the fragment, the tracking parameters and a trailing slash", () => {
    expect(
      normalizeAddress("https://a.test/page/?srsltid=abc&utm_source=x#top"),
    ).toBe("https://a.test/page");
  });

  it("keeps the parameters that name the page", () => {
    expect(normalizeAddress("https://a.test/page?section=2&utm_medium=y")).toBe(
      "https://a.test/page?section=2",
    );
  });

  it("keeps the root path", () => {
    expect(normalizeAddress("https://a.test/")).toBe("https://a.test/");
    expect(normalizeAddress("https://a.test")).toBe("https://a.test/");
  });

  it("returns an address that is not a URL as it was written", () => {
    expect(normalizeAddress("not a url")).toBe("not a url");
  });
});
