import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** What one attribute's read of options holds. */
export interface AttributeOptionsRead {
  data?: readonly QueryCatalogOption[] | undefined;
  error?: unknown;
}

/** The catalog with its loaded options, and what loads an attribute's. */
export interface UseAttributeOptionsResult<TCatalog extends QueryCatalog> {
  /** The catalog, each attribute asked for holding its options. */
  catalog: TCatalog;
  /** Why an attribute's options could not be read, by its slug. */
  failures: Readonly<Record<string, Error>>;
  /** Reads the options of an attribute, by its slug. */
  loadOptions: (attribute: string) => void;
}
