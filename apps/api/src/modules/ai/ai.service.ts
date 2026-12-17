import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenAI } from "@google/genai";
import { resolveAiProvider } from "../../config/env";
import type { GenerationInput, GenerationOutput, GenerationStrategy, StrategyFailure } from "./ai.types";
import { runChain } from "./strategy-chain";
import { GeminiImageStrategy } from "./strategies/gemini-image.strategy";
import { HybridStrategy } from "./strategies/hybrid.strategy";
import { LocalPreviewStrategy } from "./strategies/local-preview.strategy";

const buildStrategyChain = (config: ConfigService): GenerationStrategy[] => {
  const geminiApiKey = config.get<string>("GEMINI_API_KEY");
  const provider = resolveAiProvider({
    AI_PROVIDER: config.getOrThrow<"auto" | "gemini" | "local">("AI_PROVIDER"),
    GEMINI_API_KEY: geminiApiKey,
  });

  if (provider === "local" || !geminiApiKey) {
    return [new LocalPreviewStrategy()];
  }

  const client = new GoogleGenAI({ apiKey: geminiApiKey });
  const chain: GenerationStrategy[] = [
    new GeminiImageStrategy(client, {
      flash: config.getOrThrow<string>("GEMINI_FLASH_IMAGE_MODEL"),
      pro: config.getOrThrow<string>("GEMINI_PRO_IMAGE_MODEL"),
    }),
  ];
  if (config.getOrThrow<string>("HYBRID_RENDERER") === "pollinations") {
    chain.push(new HybridStrategy(client, config.getOrThrow<string>("GEMINI_PROMPT_MODEL")));
  }

  return chain;
};

@Injectable()
export class AiService {
  readonly activeStrategies: string[];
  private readonly chain: GenerationStrategy[];

  constructor(config: ConfigService) {
    this.chain = buildStrategyChain(config);
    this.activeStrategies = this.chain.map((strategy) => strategy.name);
  }

  run(input: GenerationInput, onFailure?: (failure: StrategyFailure) => void): Promise<GenerationOutput> {
    return runChain(this.chain, input, onFailure);
  }
}
