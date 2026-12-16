// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Joins one sentence per unresolved address into one refusal, numbered so each
 * problem is distinct. A lone problem stays unnumbered.
 */
export const joinUnresolvedDescriptions = (
  descriptions: readonly string[],
): string => {
  const [only] = descriptions;

  if (only !== undefined && descriptions.length === 1) {
    return only;
  }

  const numbered = descriptions
    .map((description, index) => `(${String(index + 1)}) ${description}`)
    .join(" ");

  return `${String(descriptions.length)} declared entry points did not resolve. ${numbered}`;
};
