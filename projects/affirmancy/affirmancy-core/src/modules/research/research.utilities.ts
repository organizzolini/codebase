import { TRACKING_PARAMETER_PATTERN } from "./research.constants";

// 🌎 Public Functions

/**
 * An address without fragment, tracking parameters or trailing slash;
 * unparsable ones stay as written.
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

// 🔏 Private Functions
