import type { OpenAPIObject } from "@nestjs/swagger";

export const OPENAPI_STATE = Symbol("OPENAPI_STATE");

export type OpenApiState = { document: OpenAPIObject | null };
