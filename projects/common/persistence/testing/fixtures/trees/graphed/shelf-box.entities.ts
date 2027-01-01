import { DeleteDateColumn, Entity, PrimaryColumn } from "typeorm";

// 🧬 Entities

/** A node that generates no edge of its own, and is deleted by a date. */
@Entity({ name: "shelf_boxes" })
export class ShelfBox {
  @DeleteDateColumn({ type: "timestamptz" })
  deletedAt!: Date | null;

  @PrimaryColumn({ type: "integer" })
  id!: number;
}
