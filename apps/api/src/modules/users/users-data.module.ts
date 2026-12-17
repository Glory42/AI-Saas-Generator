import { Module } from "@nestjs/common";
import { UserStatsRepository } from "./repositories/user-stats.repository";
import { UsersRepository } from "./repositories/users.repository";

@Module({
  providers: [UsersRepository, UserStatsRepository],
  exports: [UsersRepository, UserStatsRepository],
})
export class UsersDataModule {}
