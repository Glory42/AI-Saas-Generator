import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { GenerationsDataModule } from "../generations/generations-data.module";
import { ImagesController } from "./images.controller";
import { ImagesService } from "./images.service";
import { ImagesRepository } from "./repositories/images.repository";

@Module({
  imports: [AuthModule, GenerationsDataModule],
  controllers: [ImagesController],
  providers: [ImagesRepository, ImagesService],
  exports: [ImagesService, ImagesRepository],
})
export class ImagesModule {}
