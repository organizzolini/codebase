import { ViewColumn, ViewEntity } from "typeorm";

/** A materialized view, drawn apart from an ordinary view. */
@ViewEntity({ materialized: true, name: "materialized_view" })
export class ErdMaterializedView {
  @ViewColumn({ name: "total" })
  total!: number;
}
