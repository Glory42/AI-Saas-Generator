import { Global, Module } from "@nestjs/common";
import { DATABASE, DatabaseService, type Database } from "./database.service";

@Global()
@Module({
  providers: [
    DatabaseService,
    {
      provide: DATABASE,
      inject: [DatabaseService],
      useFactory: (service: DatabaseService): Database => service.db,
    },
  ],
  exports: [DatabaseService, DATABASE],
})
export class DatabaseModule {}
