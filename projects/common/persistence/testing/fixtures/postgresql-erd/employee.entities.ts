import { Column, Entity, ManyToOne } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

import { ErdDepartment } from "./department.entities";

// 🧬 Entities

/** An employee table with a department relation. */
@Entity()
export class ErdEmployee extends PostgresqlIdentifiableEntity {
  @ManyToOne(() => ErdDepartment)
  department!: ErdDepartment;

  @Column({ type: "text" })
  name!: string;
}
