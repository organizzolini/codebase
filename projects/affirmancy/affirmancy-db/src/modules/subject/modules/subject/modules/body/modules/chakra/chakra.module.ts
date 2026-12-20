import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../../../subject.module";

import { ChakraService } from "./chakra.service";

/** Owns the chakra table and the seeding that fills it. */
@Module({
  controllers: [],
  exports: [ChakraService],
  imports: [SubjectModule],
  providers: [ChakraService],
})
export class ChakraModule {}
