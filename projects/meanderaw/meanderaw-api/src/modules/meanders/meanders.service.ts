import { BadRequestException, Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import { CodeService, DrawingService } from "@codebase/meanderaw-core";

import { MeanderFilterService } from "./modules/meander-filter/meander-filter.service";
import {
  DEFAULT_SVG_REPEATS,
  MAXIMUM_SVG_REPEATS,
  meandersArgumentsSchema,
  NO_FILTER,
  svgRepeatsSchema,
} from "./modules/meander-query/meander-query.constants";
import { MeanderQueryService } from "./modules/meander-query/meander-query.service";
import { MeanderSortService } from "./modules/meander-sort/meander-sort.service";
import { SortDirection } from "./modules/meander-sort/sort-direction.entities";

import type { MeanderConnection, MeanderEntity } from "./meanders.entities";
import type { MeandersArguments } from "./modules/meander-query/meander-query.types";
import type { SortValue } from "./modules/meander-sort/meander-sort.types";
import type { GraphQLData } from "@codebase/interface";

/** Pages through the meanders, filtered by a rule tree and sorted by any shape field or characteristic. */
@Injectable()
export class MeandersService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MeanderFilterService)
    private readonly filterService: MeanderFilterService,
    @Inject(MeanderQueryService)
    private readonly queryService: MeanderQueryService,
    @Inject(MeanderSortService)
    private readonly sortService: MeanderSortService,
    @Inject(CodeService) private readonly codeService: CodeService,
    @Inject(DrawingService) private readonly drawingService: DrawingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The meander's drawing, the SVG document the CLI draws for its Code, with
   * its tile repeated `repeats` times across, from 1 to 24.
   */
  draw(
    meander: GraphQLData<MeanderEntity>,
    repeats = DEFAULT_SVG_REPEATS,
  ): string {
    const parsed = svgRepeatsSchema.safeParse(repeats);

    if (!parsed.success) {
      throw new BadRequestException(
        `Repeats must be a whole number from 1 to ${MAXIMUM_SVG_REPEATS}.`,
      );
    }

    const code = this.codeService.parse(
      meander.code,
      meander.rows,
      meander.columns,
    );

    return this.drawingService.render({
      ...code,
      repeats: code.repeats * parsed.data,
    });
  }

  /**
   * One page after a cursor, then past an offset, sorted by the sort, then Code; the total is exact.
   */
  async find(
    arguments_: MeandersArguments,
  ): Promise<GraphQLData<MeanderConnection>> {
    const parsed = meandersArgumentsSchema.safeParse(arguments_);

    if (!parsed.success) {
      throw new BadRequestException(parsed.error.message);
    }

    const { after, first, offset, sort } = parsed.data;
    const sorts = sort ?? [];

    if (sorts.length > 1 && after !== null && after !== undefined) {
      throw new BadRequestException(
        "A cursor needs one sort; page with an offset for several.",
      );
    }

    const filter =
      arguments_.filter === null || arguments_.filter === undefined
        ? null
        : await this.filterService.compile(arguments_.filter);
    const [primary] = sorts;
    const direction = primary?.direction ?? SortDirection.ASC;
    const filterHash = filter?.hash ?? NO_FILTER;
    const cursor = this.queryService.decodeCursor(after, {
      direction,
      field: primary?.field ?? "code",
      filter: filterHash,
    });
    const orders = await this.sortService.resolveOrders(sorts);
    const { entities, raw } = await this.queryService
      .buildQuery({ cursor, filter, orders })
      .offset(offset)
      .limit(first + 1)
      .getRawAndEntities<{ sort_value0: SortValue }>();
    const [firstOrder] = orders;

    return this.graphqlServerService.createConnection<
      GraphQLData<MeanderEntity>
    >({
      edges: entities.slice(0, first).map((meander, index) =>
        this.graphqlServerService.createEdge(
          {
            code: meander.code,
            columns: meander.columns,
            id: meander.id,
            isHardcoded: meander.isHardcoded,
            lattice: meander.lattice,
            repeats: meander.repeats,
            rows: meander.rows,
            symmetricalCodes: meander.symmetricalCodes,
          },
          this.graphqlServerService.toCursor({
            code: meander.code,
            direction,
            field: primary?.field ?? "code",
            filter: filterHash,
            value:
              firstOrder === undefined
                ? null
                : this.sortService.sortValue(
                    meander,
                    firstOrder.target,
                    raw[index]?.sort_value0,
                  ),
          }),
        ),
      ),
      hasNextPage: entities.length > first,
      hasPreviousPage: (after !== null && after !== undefined) || offset > 0,
      totalCount: await this.queryService.count(filter),
    });
  }
}
