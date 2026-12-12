// 🏷️ Types

/** The parsed `discover-affixes` options; each is optional. */
export interface DiscoverAffixesCommandOptions {
  /** The language whose words are scanned. */
  readonly language?: string;

  /** The fewest letters an affix may have. */
  readonly minimumAffixLength?: number;

  /** The fewest letters the stem left without the affix may have. */
  readonly minimumStemLength?: number;

  /** The fewest words that must share an affix. */
  readonly minimumWords?: number;
}
