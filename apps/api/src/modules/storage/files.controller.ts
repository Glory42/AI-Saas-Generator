import { Controller, Get, Inject, Param, Res } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { NotFoundError } from "../../commons/errors/app-error";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { LocalDiskStorage } from "./local-disk.storage";
import { STORAGE } from "./storage.tokens";
import type { StorageProvider } from "./storage.types";

// Read-only file serving for the local-disk provider; Cloudinary serves its own URLs.
@ApiTags("images")
@Controller("api/files")
export class FilesController {
  constructor(@Inject(STORAGE) private readonly storage: StorageProvider) {}

  @Get("*key")
  @ApiOperation({
    summary: "Serve a stored local file",
    description: "Available when the local storage provider is active; Cloudinary returns its own URLs.",
  })
  @ApiParam({ name: "key", schema: { type: "string" }, example: "uploads/00000000-0000-0000-0000-000000000000/00000000-0000-0000-0000-000000000000.webp" })
  @ApiResponse({
    status: 200,
    description: "Stored image bytes",
    content: { "application/octet-stream": { schema: { type: "string", format: "binary" } } },
  })
  @ApiErrorResponses(404)
  serve(@Param("key") key: string | string[], @Res() res: Response): void {
    if (!(this.storage instanceof LocalDiskStorage)) throw new NotFoundError("File not found");

    const rawKey = Array.isArray(key) ? key.join("/") : String(key);
    const filePath = this.storage.resolvePath(rawKey.replace(/^\/+/, ""));

    if (!filePath) throw new NotFoundError("File not found");

    // The web app renders these from another origin in development.
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.sendFile(filePath, { maxAge: "365d", immutable: true }, (error) => {
      if (error && !res.headersSent) {
        res.status(404).json({ error: { message: "File not found", code: "NOT_FOUND" } });
      }
    });
  }
}
