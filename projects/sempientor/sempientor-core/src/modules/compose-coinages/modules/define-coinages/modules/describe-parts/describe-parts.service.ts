import { Injectable } from "@nestjs/common";

import { MORPHEME_LABELS } from "../../../../compose-coinages.constants";

import type {
  CoinageDescription,
  PartDescription,
  PartRow,
} from "../../../../compose-coinages.types";

/**
 * Describes a coinage by the definitions of its parts.
 */
@Injectable()
export class DescribePartsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A coinage's parts in word order, each an affix with its definition or a root with its glosses. */
  public describeParts(parts: readonly PartDescription[]): string {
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
  public groupDescriptions(
    coinages: readonly { form: string; id: string }[],
    rows: readonly PartRow[],
  ): CoinageDescription[] {
    return coinages.map(({ form, id }) => {
      const parts = rows.filter((row) => row.coinageId === id);

      return {
        coinageId: id,
        description: this.describeParts(parts),
        form,
        rootForms: parts
          .filter(({ kind }) => kind === "root")
          .map((part) => part.form),
      };
    });
  }
}
