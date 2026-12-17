import { defineConfig, mergeConfig } from "vitest/config";
import { sharedConfig } from "./vitest.shared";

export default mergeConfig(
  sharedConfig,
  defineConfig({
    test: {
      include: ["tests/integration/**/*.test.ts"],
      setupFiles: ["./tests/integration/setup/env.ts"],
      globalSetup: ["./tests/integration/setup/global-setup.ts"],
      testTimeout: 20_000,
      hookTimeout: 30_000,
      fileParallelism: false,
    },
  }),
);
