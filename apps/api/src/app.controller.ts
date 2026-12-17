import { Controller, Get, Header } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

@ApiTags("system")
@Controller()
export class AppController {
  @Get("robots.txt")
  @Header("Content-Type", "text/plain")
  @ApiOperation({ summary: "Robots policy", description: "Disallows crawlers from indexing the API host." })
  @ApiResponse({ status: 200, description: "Plain-text robots.txt", content: { "text/plain": { schema: { type: "string" } } } })
  robots(): string {
    return "User-agent: *\nDisallow: /\n";
  }
}
