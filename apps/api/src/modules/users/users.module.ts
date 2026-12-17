import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { GenerationsModule } from "../generations/generations.module";
import { ImagesModule } from "../images/images.module";
import { UsersDataModule } from "./users-data.module";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";

@Module({
  imports: [AuthModule, GenerationsModule, ImagesModule, UsersDataModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
