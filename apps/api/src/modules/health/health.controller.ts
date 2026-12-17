import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ServiceUnavailableError } from "../../commons/errors/app-error";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef } from "../../openapi/openapi.schemas";
import { HealthService } from "./health.service";

@ApiTags("health")
@Controller("api/health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  // GET /api/health — liveness, never touches the database.
  @Get()
  @ApiOperation({ summary: "Liveness", description: "Never touches the database." })
  @ApiResponse({ status: 200, description: "API is alive", schema: schemaRef("HealthEnvelope") })
  live() {
    return { status: "ok" };
  }

  // GET /api/health/ready
  @Get("ready")
  @ApiOperation({ summary: "Readiness", description: "Verifies the database is reachable." })
  @ApiResponse({ status: 200, description: "Ready", schema: schemaRef("ReadyEnvelope") })
  @ApiErrorResponses(503)
  async ready() {
    if (!(await this.healthService.isDatabaseUp())) {
      throw new ServiceUnavailableError("Database is unreachable");
    }
    return { status: "ok", database: "up" };
  }
}
