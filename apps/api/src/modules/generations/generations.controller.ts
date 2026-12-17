import { Body, Controller, HttpCode, Param, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBody, ApiCookieAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { IdParamsSchema } from "../../commons/validation/common.schemas";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef, zodToOpenApiRequestSchema } from "../../openapi/openapi.schemas";
import { CreateGenerationSchema, type CreateGenerationInput } from "./dto/generations.dto";
import { GenerationsService } from "./generations.service";
import { toGenerationResponse } from "./helpers/generation-mapper.helper";

@ApiTags("generations")
@ApiCookieAuth("accessCookie")
@Controller("api/images")
@UseGuards(AuthGuard)
export class GenerationsController {
  constructor(private readonly generationsService: GenerationsService) {}

  @Post(":id/generations")
  @HttpCode(201)
  @ApiOperation({
    summary: "Render an image",
    description:
      "Checks the daily quota first, then serves a per-user content-addressed cache hit or runs the AI strategy chain. Cache hits cost $0 and still count against the quota.",
  })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @ApiBody({ schema: zodToOpenApiRequestSchema(CreateGenerationSchema) })
  @ApiResponse({ status: 201, description: "Generation result", schema: schemaRef("GenerationResultEnvelope") })
  @ApiErrorResponses(400, 401, 403, 404, 429, 502)
  async create(
    @Req() req: Request,
    @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(CreateGenerationSchema)) input: CreateGenerationInput,
  ) {
    const { user } = getAuth(req);
    const { generation, cached } = await this.generationsService.create(
      user,
      params.id,
      input.templateId,
      getClientInfo(req),
    );
    return { generation: toGenerationResponse(generation), cached };
  }
}
