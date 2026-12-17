import { Body, Controller, HttpCode, Param, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { IdParamsSchema } from "../../commons/validation/common.schemas";
import { CreateGenerationSchema, type CreateGenerationInput } from "./dto/generations.dto";
import { GenerationsService } from "./generations.service";
import { toGenerationResponse } from "./helpers/generation-mapper.helper";

@Controller("api/images")
@UseGuards(AuthGuard)
export class GenerationsController {
  constructor(private readonly generationsService: GenerationsService) {}

  @Post(":id/generations")
  @HttpCode(201)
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
