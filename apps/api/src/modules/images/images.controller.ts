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
import type { Request } from "express";
import multer from "multer";
import { BadRequestError } from "../../commons/errors/app-error";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { CursorQuerySchema, IdParamsSchema, type CursorQuery } from "../../commons/validation/common.schemas";
import { MAX_UPLOAD_BYTES } from "./constants/images.constants";
import { toImageResponse, toImageWithGenerationsResponse } from "./helpers/image-mapper.helper";
import { ImagesService } from "./images.service";

const uploadOptions = {
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
};

// Format is checked from the bytes in the service; multer only bounds size and count.
@Controller("api/images")
@UseGuards(AuthGuard)
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post()
  @HttpCode(201)
  @UseInterceptors(FileInterceptor("image", uploadOptions))
  async upload(@Req() req: Request, @UploadedFile() file?: Express.Multer.File) {
    const { user } = getAuth(req);
    if (!file) throw new BadRequestError("Attach an image in the 'image' field");

    const image = await this.imagesService.upload(user.id, file.buffer, getClientInfo(req));
    return { image: toImageResponse(image) };
  }

  @Get()
  async list(
    @Req() req: Request,
    @Query(new ZodValidationPipe(CursorQuerySchema)) query: CursorQuery,
  ) {
    const { user } = getAuth(req);
    const page = await this.imagesService.listPage(user.id, query.limit, query.cursor);
    return { items: page.items.map(toImageWithGenerationsResponse), nextCursor: page.nextCursor };
  }

  @Get(":id")
  async getById(
    @Req() req: Request,
    @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string },
  ) {
    const { user } = getAuth(req);
    const image = await this.imagesService.getOwnedWithGenerations(user.id, params.id);
    return { image: toImageWithGenerationsResponse(image) };
  }

  @Delete(":id")
  @HttpCode(204)
  async delete(
    @Req() req: Request,
    @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string },
  ): Promise<void> {
    const { user } = getAuth(req);
    await this.imagesService.delete(user.id, params.id, getClientInfo(req));
  }
}
