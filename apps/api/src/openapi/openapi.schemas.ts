import type { SchemaObject } from "@nestjs/swagger";
import { z } from "zod";

export const zodToOpenApiSchema = (schema: z.ZodType): SchemaObject =>
  z.toJSONSchema(schema, { target: "openapi-3.0" }) as SchemaObject;

// Request schemas can contain input transforms (trim/lowercase email) that have no output JSON Schema.
export const zodToOpenApiRequestSchema = (schema: z.ZodType): SchemaObject =>
  z.toJSONSchema(schema, { target: "openapi-3.0", io: "input" }) as SchemaObject;

export const roleSchema = z.enum(["user", "admin"]);
export const modelTierSchema = z.enum(["flash", "pro"]);
export const generationStatusSchema = z.enum(["pending", "completed", "failed"]);

export const UserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  username: z.string(),
  role: roleSchema,
  createdAt: z.iso.datetime(),
});

export const TemplateSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  modelTier: modelTierSchema,
});

export const ImageSchema = z.object({
  id: z.uuid(),
  originalUrl: z.string(),
  width: z.number().int(),
  height: z.number().int(),
  createdAt: z.iso.datetime(),
});

export const GenerationSchema = z.object({
  id: z.uuid(),
  imageId: z.uuid(),
  templateId: z.string(),
  modelTier: modelTierSchema,
  status: generationStatusSchema,
  resultUrl: z.string().nullable(),
  costUsd: z.number(),
  cached: z.boolean(),
  errorMessage: z.string().nullable(),
  createdAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
});

export const ImageWithGenerationsSchema = ImageSchema.extend({
  generations: z.array(GenerationSchema),
});

export const UsageStatsSchema = z.object({
  totalImages: z.number().int(),
  totalGenerations: z.number().int(),
  cachedGenerations: z.number().int(),
  totalCostUsd: z.number(),
  generationsByTier: z.object({ flash: z.number().int(), pro: z.number().int() }),
  mostUsedTemplateId: z.string().nullable(),
  quota: z.object({
    limit: z.number().int().nullable(),
    used: z.number().int(),
    resetsAt: z.iso.datetime(),
  }),
});

export const AdminStatsSchema = z.object({
  totalUsers: z.number().int(),
  adminUsers: z.number().int(),
  totalImages: z.number().int(),
  totalGenerations: z.number().int(),
  cachedGenerations: z.number().int(),
  failedGenerations: z.number().int(),
  generationsLast24h: z.number().int(),
  totalCostUsd: z.number(),
});

export const AdminUserSchema = UserSchema.extend({
  imageCount: z.number().int(),
  generationCount: z.number().int(),
  totalCostUsd: z.number(),
});

export const AuditLogSchema = z.object({
  id: z.uuid(),
  actorId: z.uuid().nullable(),
  actorEmail: z.string().nullable(),
  action: z.string(),
  metadata: z.record(z.string(), z.unknown()),
  ipAddress: z.string().nullable(),
  createdAt: z.iso.datetime(),
});

export const ErrorEnvelopeSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.string(),
    details: z.unknown().optional(),
  }),
});

export const UserEnvelopeSchema = z.object({ user: UserSchema });
export const SessionEnvelopeSchema = z.object({ user: UserSchema.nullable() });
export const SuccessEnvelopeSchema = z.object({ success: z.literal(true) });
export const TemplateListEnvelopeSchema = z.object({ templates: z.array(TemplateSchema) });
export const TemplateEnvelopeSchema = z.object({ template: TemplateSchema });
export const ImageEnvelopeSchema = z.object({ image: ImageSchema });
export const ImageDetailEnvelopeSchema = z.object({ image: ImageWithGenerationsSchema });
export const ImageListEnvelopeSchema = z.object({
  items: z.array(ImageWithGenerationsSchema),
  nextCursor: z.string().nullable(),
});
export const GenerationResultEnvelopeSchema = z.object({
  generation: GenerationSchema,
  cached: z.boolean(),
});
export const UsageStatsEnvelopeSchema = z.object({ stats: UsageStatsSchema });
export const AdminStatsEnvelopeSchema = z.object({ stats: AdminStatsSchema });
export const AdminUserListEnvelopeSchema = z.object({
  items: z.array(AdminUserSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});
export const AuditLogListEnvelopeSchema = z.object({
  items: z.array(AuditLogSchema),
  nextCursor: z.string().nullable(),
});
export const HealthEnvelopeSchema = z.object({ status: z.literal("ok") });
export const ReadyEnvelopeSchema = z.object({
  status: z.literal("ok"),
  database: z.literal("up"),
});

export const openApiComponentSchemas = {
  ErrorEnvelope: zodToOpenApiSchema(ErrorEnvelopeSchema),
  User: zodToOpenApiSchema(UserSchema),
  Template: zodToOpenApiSchema(TemplateSchema),
  Image: zodToOpenApiSchema(ImageSchema),
  Generation: zodToOpenApiSchema(GenerationSchema),
  ImageWithGenerations: zodToOpenApiSchema(ImageWithGenerationsSchema),
  UsageStats: zodToOpenApiSchema(UsageStatsSchema),
  AdminStats: zodToOpenApiSchema(AdminStatsSchema),
  AdminUser: zodToOpenApiSchema(AdminUserSchema),
  AuditLog: zodToOpenApiSchema(AuditLogSchema),
  UserEnvelope: zodToOpenApiSchema(UserEnvelopeSchema),
  SessionEnvelope: zodToOpenApiSchema(SessionEnvelopeSchema),
  SuccessEnvelope: zodToOpenApiSchema(SuccessEnvelopeSchema),
  TemplateListEnvelope: zodToOpenApiSchema(TemplateListEnvelopeSchema),
  TemplateEnvelope: zodToOpenApiSchema(TemplateEnvelopeSchema),
  ImageEnvelope: zodToOpenApiSchema(ImageEnvelopeSchema),
  ImageDetailEnvelope: zodToOpenApiSchema(ImageDetailEnvelopeSchema),
  ImageListEnvelope: zodToOpenApiSchema(ImageListEnvelopeSchema),
  GenerationResultEnvelope: zodToOpenApiSchema(GenerationResultEnvelopeSchema),
  UsageStatsEnvelope: zodToOpenApiSchema(UsageStatsEnvelopeSchema),
  AdminStatsEnvelope: zodToOpenApiSchema(AdminStatsEnvelopeSchema),
  AdminUserListEnvelope: zodToOpenApiSchema(AdminUserListEnvelopeSchema),
  AuditLogListEnvelope: zodToOpenApiSchema(AuditLogListEnvelopeSchema),
  HealthEnvelope: zodToOpenApiSchema(HealthEnvelopeSchema),
  ReadyEnvelope: zodToOpenApiSchema(ReadyEnvelopeSchema),
} as const;

export type OpenApiSchemaName = keyof typeof openApiComponentSchemas;

export const schemaRef = (name: OpenApiSchemaName): SchemaObject & { $ref: string } => ({
  $ref: `#/components/schemas/${name}`,
});
