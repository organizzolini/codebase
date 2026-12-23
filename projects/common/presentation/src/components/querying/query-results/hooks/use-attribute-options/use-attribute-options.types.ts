import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** What the attributes asked for have given so far. */
export interface AttributeOptionsState {
  failures: Readonly<Record<string, Error>>;
  loaded: Readonly<Record<string, readonly QueryCatalogOption[]>>;
}

/** An attribute asked, or what its read gave or threw. */
export interface AttributeOptionsStep {
  attribute: string;
  options?: readonly QueryCatalogOption[];
  thrown?: unknown;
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
