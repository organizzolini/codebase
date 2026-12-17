import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In } from "typeorm";

import { Characteristic, MeanderCharacteristic } from "@codebase/meanderaw-db";

import type { MeanderCharacteristicValueEntity } from "./meander-characteristic-value.entities";
import type { GraphQLData } from "@codebase/interface";
import type { Repository } from "typeorm";

/** Reads the characteristic values the meanders hold. */
@Injectable()
export class MeanderCharacteristicsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Characteristic)
    private readonly characteristicRepository: Repository<Characteristic>,
    @InjectRepository(MeanderCharacteristic)
    private readonly bridgeRepository: Repository<MeanderCharacteristic>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The non-zero values each meander holds, in the order of the ids, in two
   * reads however many ids: the catalog, then the bridge rows.
   */
  async findCharacteristicsFor(
    meanderIds: readonly string[],
  ): Promise<GraphQLData<MeanderCharacteristicValueEntity>[][]> {
    const catalog = await this.characteristicRepository.find({
      order: { key: "ASC" },
    });
    const rows = await this.bridgeRepository.find({
      where: {
        characteristicId: In(catalog.map(({ id }) => id)),
        meanderId: In([...meanderIds]),
      },
    });
    const values = new Map(
      rows.map((row) => [
        `${row.characteristicId}:${row.meanderId}`,
        row.value,
      ]),
    );

    return meanderIds.map((meanderId) =>
      catalog.flatMap(({ id, isPattern, key, name }) => {
        const value = values.get(`${id}:${meanderId}`);

        return value === undefined ? [] : [{ isPattern, key, name, value }];
      }),
    );
  }
}
