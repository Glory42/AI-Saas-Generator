import { Module } from "@nestjs/common";
import { GenerationsRepository } from "./repositories/generations.repository";

@Module({
  providers: [GenerationsRepository],
  exports: [GenerationsRepository],
})
export class GenerationsDataModule {}
