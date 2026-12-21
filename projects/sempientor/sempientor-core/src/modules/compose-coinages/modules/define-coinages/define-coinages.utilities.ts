import { MORPHEME_LABELS } from "../../compose-coinages.constants";

import type {
  CoinageDescription,
  PartDescription,
  PartRow,
} from "../../compose-coinages.types";

// 🌎 Public Functions

/** A coinage's parts in word order, each an affix with its definition or a root with its glosses. */
export function describeParts(parts: readonly PartDescription[]): string {
  return parts
    .map((part) => {
      const label = MORPHEME_LABELS[part.kind](part.form);
      const meaning = [part.definition ?? "", ...part.glosses]
        .filter((text) => text !== "")
        .join("; ");

      return meaning === "" ? label : `${label} (${meaning})`;
    })
    .join(" + ");
}

/** Each coinage's description and root forms from its parts, in the order of `coinages`. */
export function groupDescriptions(
  coinages: readonly { form: string; id: string }[],
  rows: readonly PartRow[],
): CoinageDescription[] {
  return coinages.map(({ form, id }) => {
    const parts = rows.filter((row) => row.coinageId === id);

    return {
      coinageId: id,
      description: describeParts(parts),
      form,
      rootForms: parts
        .filter(({ kind }) => kind === "root")
        .map((part) => part.form),
    };
  });
}

// 🔏 Private Functions
