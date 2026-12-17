import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import multer from "multer";
import { BadRequestError } from "../../commons/errors/app-error";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { CursorQuerySchema, IdParamsSchema, type CursorQuery } from "../../commons/validation/common.schemas";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef } from "../../openapi/openapi.schemas";
import { MAX_UPLOAD_BYTES } from "./constants/images.constants";
import { toImageResponse, toImageWithGenerationsResponse } from "./helpers/image-mapper.helper";
import { ImagesService } from "./images.service";

const uploadOptions = {
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
};

// Format is checked from the bytes in the service; multer only bounds size and count.
@ApiTags("images")
@ApiCookieAuth("accessCookie")
@Controller("api/images")
@UseGuards(AuthGuard)
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post()
  @HttpCode(201)
  @UseInterceptors(FileInterceptor("image", uploadOptions))
  @ApiConsumes("multipart/form-data")
  @ApiOperation({
    summary: "Upload an image",
    description: "Normalizes JPEG/PNG/WebP to WebP, rotates via EXIF, strips metadata and stores it.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["image"],
      properties: { image: { type: "string", format: "binary" } },
    },
  })
  @ApiResponse({ status: 201, description: "Image uploaded", schema: schemaRef("ImageEnvelope") })
  @ApiErrorResponses(400, 401, 403, 413, 415)
  async upload(@Req() req: Request, @UploadedFile() file?: Express.Multer.File) {
    const { user } = getAuth(req);
    if (!file) throw new BadRequestError("Attach an image in the 'image' field");

    const image = await this.imagesService.upload(user.id, file.buffer, getClientInfo(req));
    return { image: toImageResponse(image) };
  }

  @Get()
  @ApiOperation({ summary: "List images", description: "Newest first with all generations, using keyset pagination." })
  @ApiQuery({ name: "limit", required: false, schema: { type: "integer", minimum: 1, maximum: 50, default: 20 } })
  @ApiQuery({ name: "cursor", required: false, schema: { type: "string" }, description: "Opaque cursor from nextCursor" })
  @ApiResponse({ status: 200, description: "Image page", schema: schemaRef("ImageListEnvelope") })
  @ApiErrorResponses(400, 401, 403)
  async list(@Req() req: Request, @Query(new ZodValidationPipe(CursorQuerySchema)) query: CursorQuery) {
    const { user } = getAuth(req);
    const page = await this.imagesService.listPage(user.id, query.limit, query.cursor);
    return { items: page.items.map(toImageWithGenerationsResponse), nextCursor: page.nextCursor };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get an image", description: "Returns the image and all its generations, newest first." })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @ApiResponse({ status: 200, description: "Image with generations", schema: schemaRef("ImageDetailEnvelope") })
  @ApiErrorResponses(400, 401, 403, 404)
  async getById(@Req() req: Request, @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string }) {
    const { user } = getAuth(req);
    const image = await this.imagesService.getOwnedWithGenerations(user.id, params.id);
    return { image: toImageWithGenerationsResponse(image) };
  }

  @Delete(":id")
  @HttpCode(204)
  @ApiOperation({
    summary: "Delete an image",
    description: "Deletes the image and its generations, plus stored result files no other generation still uses.",
  })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @ApiResponse({ status: 204, description: "Image deleted" })
  @ApiErrorResponses(400, 401, 403, 404)
  async delete(@Req() req: Request, @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string }): Promise<void> {
    const { user } = getAuth(req);
    await this.imagesService.delete(user.id, params.id, getClientInfo(req));
  }
}
