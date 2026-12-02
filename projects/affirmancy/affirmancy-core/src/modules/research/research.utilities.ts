import { TRACKING_PARAMETER_PATTERN } from "./research.constants";

/**
 * An address in the form two results for one page share: no fragment, no
 * tracking parameters, no trailing slash. One that cannot be parsed stays as
 * written.
 */
export function normalizeAddress(address: string): string {
  try {
    const url = new URL(address);

    url.hash = "";

    url.search = new URLSearchParams(
      [...url.searchParams].filter(
        ([name]) => !TRACKING_PARAMETER_PATTERN.test(name),
      ),
    ).toString();

    url.pathname = url.pathname.replace(/\/+$/u, "") || "/";

    return url.toString();
  } catch {
    return address;
  }
}
