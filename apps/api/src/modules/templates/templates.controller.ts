import { Controller, Get, Header, Param } from "@nestjs/common";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { TemplateParamsSchema } from "./dto/templates.dto";
import { toTemplateResponse } from "./helpers/template-mapper.helper";
import { TemplatesService } from "./templates.service";

@Controller("api/templates")
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @Header("Cache-Control", "public, max-age=300")
  list() {
    return { templates: this.templatesService.list().map(toTemplateResponse) };
  }

  @Get(":id")
  @Header("Cache-Control", "public, max-age=300")
  getById(@Param(new ZodValidationPipe(TemplateParamsSchema)) params: { id: string }) {
    return { template: toTemplateResponse(this.templatesService.getOrThrowNotFound(params.id)) };
  }
}
