import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ImagesModule } from "../images/images.module";
import { TemplatesModule } from "../templates/templates.module";
import { GenerationsController } from "./generations.controller";
import { GenerationsService } from "./generations.service";
import { GenerationsDataModule } from "./generations-data.module";

@Module({
  imports: [AuthModule, ImagesModule, GenerationsDataModule, TemplatesModule],
  controllers: [GenerationsController],
  providers: [GenerationsService],
  exports: [GenerationsService],
})
export class GenerationsModule {}
