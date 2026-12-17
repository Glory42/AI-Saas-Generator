import type { PipeTransform } from "@nestjs/common";
import type { z } from "zod";
import { parseInput } from "../validation/parse-input";

export class ZodValidationPipe<TSchema extends z.ZodType> implements PipeTransform {
  constructor(private readonly schema: TSchema) {}

  transform(value: unknown): z.output<TSchema> {
    return parseInput(this.schema, value);
  }
}
