import { Module } from "@nestjs/common";

import { PathUtilitiesModule } from "../../path-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { BottomBorderTouchCountAttributeService } from "./bottom-border-touch-count-attribute.service";
import { TopBorderTouchCountAttributeService } from "./top-border-touch-count-attribute.service";

/**
 * Provides and exports BottomBorderTouchCountAttributeService, TopBorderTouchCountAttributeService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    BottomBorderTouchCountAttributeService,
    TopBorderTouchCountAttributeService,
  ],
  imports: [ConnectivityModule, PathUtilitiesModule],
  providers: [
    BottomBorderTouchCountAttributeService,
    TopBorderTouchCountAttributeService,
  ],
})
export class BottomBorderTouchCountAttributeModule {}
