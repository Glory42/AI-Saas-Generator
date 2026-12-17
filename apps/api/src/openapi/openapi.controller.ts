import { Controller, Get, Header, Inject } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ServiceUnavailableError } from "../commons/errors/app-error";
import { OPENAPI_STATE, type OpenApiState } from "./openapi.state";

@ApiTags("system")
@Controller("api")
export class OpenApiController {
  constructor(@Inject(OPENAPI_STATE) private readonly state: OpenApiState) {}

  @Get("openapi.json")
  @Header("Cache-Control", "public, max-age=300")
  @ApiOperation({ summary: "OpenAPI document", description: "The generated OpenAPI 3.0 specification for this API." })
  @ApiResponse({
    status: 200,
    description: "OpenAPI 3.0 document",
    content: { "application/json": { schema: { type: "object" } } },
  })
  openapi() {
    if (!this.state.document) throw new ServiceUnavailableError("OpenAPI document is not available");
    return this.state.document;
  }
}
