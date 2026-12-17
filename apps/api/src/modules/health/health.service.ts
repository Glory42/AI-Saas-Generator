import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../../database/database.service";

@Injectable()
export class HealthService {
  constructor(private readonly databaseService: DatabaseService) {}

  isDatabaseUp(): Promise<boolean> {
    return this.databaseService.isReachable();
  }
}
