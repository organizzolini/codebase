import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { ElementService } from "./element.service";

/** Owns the element, color, metal, gemstone, number and Kabbalah world tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [ElementService],
  imports: [SubjectModule],
  providers: [ElementService],
})
export class ElementModule {}
