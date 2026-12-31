import path from "node:path";
import { defineConfig } from "vitest/config";

const at = (folder: string) => path.resolve(import.meta.dirname, folder);

export default defineConfig({
  resolve: { alias: { "@templates": at("templates"), "@": at("src"), "server-only": at("tests/helpers/empty.ts") } },
  test: { hookTimeout: 40_000, // the test database starts slowly on a busy computer
    include: ["tests/unit/**/*.test.ts"], globalSetup: "tests/helpers/database.ts", setupFiles: "tests/helpers/own-database.ts", testTimeout: 15_000 },
});
