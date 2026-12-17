import { Injectable } from "@nestjs/common";
import { BadRequestError, NotFoundError } from "../../commons/errors/app-error";
import { TEMPLATES, TEMPLATES_BY_ID, type TemplateDefinition } from "./constants/templates.constants";

@Injectable()
export class TemplatesService {
  list(): readonly TemplateDefinition[] {
    return TEMPLATES;
  }

  getOrThrowNotFound(id: string): TemplateDefinition {
    const template = TEMPLATES_BY_ID.get(id);
    if (!template) throw new NotFoundError("Template not found");
    return template;
  }

  // An unknown template in a generation request is a bad request, not a missing resource.
  getForGeneration(id: string): TemplateDefinition {
    const template = TEMPLATES_BY_ID.get(id);
    if (!template) throw new BadRequestError(`Unknown template '${id}'`);
    return template;
  }
}
