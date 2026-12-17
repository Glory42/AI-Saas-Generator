import { Controller, Get, Header, Param } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef } from "../../openapi/openapi.schemas";
import { TemplateParamsSchema } from "./dto/templates.dto";
import { toTemplateResponse } from "./helpers/template-mapper.helper";
import { TemplatesService } from "./templates.service";

@ApiTags("templates")
@Controller("api/templates")
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @Header("Cache-Control", "public, max-age=300")
  @ApiOperation({ summary: "List templates", description: "Available styles and their model tier; system prompts stay server-side." })
  @ApiResponse({ status: 200, description: "Template catalog", schema: schemaRef("TemplateListEnvelope") })
  list() {
    return { templates: this.templatesService.list().map(toTemplateResponse) };
  }

  @Get(":id")
  @Header("Cache-Control", "public, max-age=300")
  @ApiOperation({ summary: "Get a template" })
  @ApiParam({ name: "id", schema: { type: "string", pattern: "^[a-z0-9-]+$" }, example: "ecommerce-clean" })
  @ApiResponse({ status: 200, description: "Template", schema: schemaRef("TemplateEnvelope") })
  @ApiErrorResponses(400, 404)
  getById(@Param(new ZodValidationPipe(TemplateParamsSchema)) params: { id: string }) {
    return { template: toTemplateResponse(this.templatesService.getOrThrowNotFound(params.id)) };
  }
}
