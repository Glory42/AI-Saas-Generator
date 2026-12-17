import { Controller, Get } from "@nestjs/common";
import { ServiceUnavailableError } from "../../commons/errors/app-error";
import { HealthService } from "./health.service";

@Controller("api/health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  // GET /api/health — liveness, never touches the database.
  @Get()
  live() {
    return { status: "ok" };
  }

  // GET /api/health/ready
  @Get("ready")
  async ready() {
    if (!(await this.healthService.isDatabaseUp())) {
      throw new ServiceUnavailableError("Database is unreachable");
    }
    return { status: "ok", database: "up" };
  }
}
