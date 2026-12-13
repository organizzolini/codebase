// 🌎 Public Functions

/**
 * The words a stem may stand for, most literal first: the stem itself, with a
 * silent `e` back, undoubled (`napp` to `nap`), or a final `i` as `y`. A
 * prefix's stem is never restored.
 */
export function restoredStems(
  stem: string,
  kind: "prefix" | "suffix",
): string[] {
  if (kind === "prefix") {
    return [stem];
  }

  const last = stem.at(-1) ?? "";
  const candidates = [
    stem,
    `${stem}e`,
    ...(last === stem.at(-2) && isConsonant(last) ? [stem.slice(0, -1)] : []),
    ...(last === "i" ? [`${stem.slice(0, -1)}y`] : []),
  ];

  return [...new Set(candidates)];
}

// 🔏 Private Functions

/** Whether `letter` is a consonant, the only kind a stem doubles. */
function isConsonant(letter: string): boolean {
  return letter !== "" && !"aeiou".includes(letter);
}
