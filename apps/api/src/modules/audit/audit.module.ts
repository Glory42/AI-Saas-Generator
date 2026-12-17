import { Global, Module } from "@nestjs/common";
import { AuditService } from "./audit.service";
import { AuditRepository } from "./repositories/audit.repository";

@Global()
@Module({
  providers: [AuditRepository, AuditService],
  exports: [AuditService],
})
export class AuditModule {}
