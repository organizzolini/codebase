/**
 * Collects a repeatable, comma-separated flag: `--category a,b --category c`
 * gives `[a, b, c]`.
 */
export function collectValues(
  value: string,
  previous: readonly string[] = [],
): string[] {
  return [
    ...previous,
    ...value
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0),
  ];
}
