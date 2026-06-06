const path = require("node:path");

/** @type {import('@storybook/nextjs-vite').StorybookConfig} */
const config = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/nextjs-vite",
    options: {},
  },
  viteFinal: async (viteConfig) => ({
    ...viteConfig,
    resolve: {
      ...(viteConfig.resolve ?? {}),
      alias: {
        ...((viteConfig.resolve && viteConfig.resolve.alias) || {}),
        "@": path.resolve(__dirname, ".."),
      },
    },
  }),
};

module.exports = config;
