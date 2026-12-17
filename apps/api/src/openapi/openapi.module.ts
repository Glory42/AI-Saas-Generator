import { Module } from "@nestjs/common";
import { OpenApiController } from "./openapi.controller";
import { OPENAPI_STATE, type OpenApiState } from "./openapi.state";

@Module({
  controllers: [OpenApiController],
  providers: [{ provide: OPENAPI_STATE, useValue: { document: null } satisfies OpenApiState }],
  exports: [OPENAPI_STATE],
})
export class OpenApiModule {}
