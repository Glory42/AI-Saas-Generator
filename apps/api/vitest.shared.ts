import { defineConfig } from "vitest/config";
import swc from "unplugin-swc";

export const sharedConfig = defineConfig({
  plugins: [
    swc.vite({
      jsc: {
        parser: { syntax: "typescript", decorators: true },
        transform: { legacyDecorator: true, decoratorMetadata: true },
        target: "es2022",
      },
    }),
  ],
  test: {
    environment: "node",
    clearMocks: true,
    restoreMocks: true,
  },
});
