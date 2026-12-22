// 🏷️ Types

/** A filter of the level's group and its member count. */
export interface BitmapHeading {
  readonly count: number;
  readonly filter: FilterReference;

  /** Each asked measure over the heading's numbers; `{}` when none were asked. */
  readonly measures: Readonly<Record<string, null | number>>;
}

/** One page of headings and the non-empty heading total. */
export interface BitmapLevel {
  readonly headings: BitmapHeading[];
  readonly total: number;
}

/** A level row: a heading, or nulls, with the total. */
export interface BitmapLevelRow {
  readonly group_slug: null | string;
  readonly heading_count: null | string;
  readonly measures?: null | Record<string, null | number | string>;
  readonly slug: null | string;
  readonly total: string;
}

/** A lookup row: a stored group, or a stored filter. */
export interface BitmapLookupRow {
  readonly group_slug: string;
  readonly kind: "filter" | "group";
  readonly slug: null | string;
}

/** An aggregate over a members column, named for the result. */
export interface BitmapMeasure {
  readonly aggregate: "count" | "max" | "min" | "sum";

  /** The members column; `count` takes none. */
  readonly column?: string;

  /** The result key, a lowercase identifier. */
  readonly name: string;
}

/** A members row: a key, or null, with the total. */
export interface BitmapMemberRow {
  readonly member_key: null | number | string;
  readonly total: string;
}

/** One page of member keys and the matching total. */
export interface BitmapMembers {
  readonly members: bigint[];
  readonly total: number;
}

/** Validated, quoted table and column names, and the parameter binder. */
export interface BitmapNames {
  readonly bind: (value: unknown) => string;
  readonly filters: { readonly [K in keyof BitmapTables["filters"]]: string };
  readonly groups: Record<keyof BitmapTables["groups"], string>;
  readonly members: Record<keyof BitmapTables["members"], string>;
  readonly ranks?: Record<keyof NonNullable<BitmapTables["ranks"]>, string>;
}

/** The path opened, the page, and the members' order. */
export interface BitmapPosition {
  readonly page: Page;
  readonly path: readonly FilterReference[];

  /** Orders members only; `level` ignores it. */
  readonly sort?: BitmapSort;
}

/** The selection, the levels it opens, and the headings' order. */
export interface BitmapQuery {
  /** Filters kept as headings; a level naming none keeps all. */
  readonly chosenHeadings?: readonly FilterReference[];

  readonly filter?: FilterNode;

  /** The old name of `chosenHeadings`, kept until callers move. */
  readonly headings?: readonly FilterReference[];

  /** Group slugs, top level first; `path` opens them one at a time. */
  readonly levels: readonly GroupReference[];

  /** Totals over each heading's numbers, returned on the headings. */
  readonly measures?: readonly BitmapMeasure[];

  /**
   * Columns whose first non-null value orders headings when `sort` names
   * none; omitted, count does.
   */
  readonly order?: readonly string[];

  /** Orders headings only; `members` ignores it. */
  readonly sort: BitmapSort;
}

/** The slugs a query names, to check before any data query. */
export interface BitmapReferences {
  readonly filters: readonly FilterReference[];
  readonly groups: readonly GroupReference[];
}

/** An order by a column; omitted, key or count order. */
export interface BitmapSort {
  readonly column?: string;
  readonly descending?: boolean;
}

/** SQL text and its bind parameters; no slug is interpolated. */
export interface BitmapStatement {
  readonly parameters: readonly unknown[];
  readonly text: string;
}

/** The adopter's table and column names, each a lowercase identifier. */
export interface BitmapTables {
  readonly filters: {
    /** The roaringbitmap column. */
    readonly bitmap: string;

    /** The stored member count. */
    readonly count: string;

    /** The column holding the group's id. */
    readonly group: string;

    /** Optional boolean column: only filters holding true are headings. */
    readonly heading?: string;

    readonly slug: string;
    readonly table: string;
  };
  readonly groups: {
    readonly id: string;
    readonly slug: string;
    readonly table: string;
  };
  readonly members: {
    /** The member key, `integer` or `bigint`; values must stay below 2^31. */
    readonly key: string;
    readonly table: string;
  };
  /**
   * Optional table of ranked rows some filters name, ordering the headings
   * the query's `order` columns leave null.
   */
  readonly ranks?: {
    readonly id: string;
    readonly rank: string;

    /** The filters column holding the ranked row's id. */
    readonly reference: string;
    readonly table: string;
  };
}

/** An AND/OR/NOT tree whose leaves are stored filters or column ranges. */
export type FilterNode =
  | { readonly and: readonly FilterNode[] }
  | { readonly filter: FilterReference }
  | { readonly not: FilterNode }
  | { readonly or: readonly FilterNode[] }
  | {
      readonly range: {
        readonly column: string;
        /** The exclusive end; omit for no upper bound. */
        readonly end?: number;
        /** The inclusive start; omit for no lower bound. */
        readonly start?: number;
      };
    };

/** A filter named by its group's slug and its own. */
export interface FilterReference {
  /** The slug of the group the filter belongs to. */
  readonly group: GroupReference;

  /** The filter's slug within its group. */
  readonly slug: string;
}

/** The slug of a group. */
export type GroupReference = string;

/** One page of rows. */
export interface Page {
  readonly limit: number;
  readonly offset: number;
}
