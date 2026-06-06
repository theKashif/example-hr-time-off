const path = require("node:path");
const react = require("@vitejs/plugin-react").default;
const { defineConfig } = require("vitest/config");

const rootDir = __dirname;

module.exports = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": rootDir,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup/vitest.setup.js"],
    include: ["tests/**/*.test.js", "tests/**/*.test.jsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      reportsDirectory: "./coverage",
    },
  },
});
