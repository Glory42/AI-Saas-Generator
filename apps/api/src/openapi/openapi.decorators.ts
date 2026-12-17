import { applyDecorators } from "@nestjs/common";
import { ApiResponse } from "@nestjs/swagger";
import { schemaRef } from "./openapi.schemas";

const DESCRIPTIONS: Record<number, string> = {
  400: "Invalid input, malformed JSON or unacceptable values",
  401: "Missing, expired or revoked session",
  403: "Authenticated but not allowed (or an untrusted Origin on a mutation)",
  404: "Resource not found or not owned by the caller",
  409: "Conflict with an existing resource",
  413: "Request body or upload too large",
  415: "Unsupported upload format",
  429: "Rate limited, locked out or daily quota exceeded",
  502: "Generation failed on every strategy",
  503: "A dependency is unavailable",
};

// Reusable error responses so each endpoint documents the failures a caller can hit.
export const ApiErrorResponses = (...statuses: number[]) =>
  applyDecorators(
    ...statuses.map((status) =>
      ApiResponse({
        status,
        description: DESCRIPTIONS[status] ?? "Error",
        schema: schemaRef("ErrorEnvelope"),
      }),
    ),
  );
