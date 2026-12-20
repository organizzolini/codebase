import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In } from "typeorm";

import { Characteristic } from "@codebase/meanderaw-db";

import { KEY_ORDER, SHAPE_GROUP_FIELDS } from "./meander-group-tree.constants";

import type { MeanderGroupEntity } from "./meander-group-tree.entities";
import type { GroupLevel, ShapeGroupField } from "./meander-group-tree.types";
import type { GraphQLData } from "@codebase/interface";
import type { Repository } from "typeorm";

/** Resolves grouping levels and nests flat counted key paths into ordered group trees. */
@Injectable()
export class MeanderGroupTreeService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Characteristic)
    private readonly characteristicRepository: Repository<Characteristic>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sorts every list of groups by key, in place. */
  private ordered(
    roots: GraphQLData<MeanderGroupEntity>[],
    nodes: ReadonlyMap<string, GraphQLData<MeanderGroupEntity>>,
  ): GraphQLData<MeanderGroupEntity>[] {
    for (const list of [roots, ...[...nodes.values()].map((n) => n.groups)]) {
      list.sort((left, right) => KEY_ORDER.compare(left.value, right.value));
    }

    return roots;
  }

  /** The shape field a level names, if it names one. */
  private shapeField(field: string): ShapeGroupField | undefined {
    return SHAPE_GROUP_FIELDS.find((candidate) => candidate === field);
  }

  // 🌎 Public Methods

  /** Nests key paths into groups, counts summed up the levels, keys in natural order. */
  nest(
    rows: readonly { count: number; keys: readonly string[] }[],
    fields: readonly string[],
  ): GraphQLData<MeanderGroupEntity>[] {
    const roots: GraphQLData<MeanderGroupEntity>[] = [];
    const nodes = new Map<string, GraphQLData<MeanderGroupEntity>>();

    for (const row of rows) {
      let branch = roots;
      let path = "";

      for (const [depth, value] of row.keys.entries()) {
        path += `\u0000${value}`;

        const node = nodes.get(path) ?? {
          count: 0,
          field: fields[depth] ?? "",
          groups: [],
          value,
        };

        if (!nodes.has(path)) {
          nodes.set(path, node);
          branch.push(node);
        }

        node.count += row.count;
        branch = node.groups;
      }
    }

    return this.ordered(roots, nodes);
  }

  /** Reads what each level names, refusing a field that is neither shape nor characteristic. */
  async resolveLevels(fields: readonly string[]): Promise<GroupLevel[]> {
    const keys = fields.filter((field) => !this.shapeField(field));
    const found =
      keys.length === 0
        ? []
        : await this.characteristicRepository.findBy({ key: In(keys) });
    const catalog = new Map(found.map((entry) => [entry.key, entry]));

    return fields.map((field): GroupLevel => {
      const characteristic = catalog.get(field);

      if (characteristic !== undefined) {
        return {
          field,
          id: characteristic.id,
          isBoolean: characteristic.valueType === "boolean",
          kind: "characteristic",
        };
      }

      const shape = this.shapeField(field);

      if (shape === undefined) {
        throw new BadRequestException(`Cannot group by "${field}".`);
      }

      return { field: shape, kind: "shape" };
    });
  }
}
