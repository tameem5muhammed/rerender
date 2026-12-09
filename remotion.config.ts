import path from "path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.overrideWebpackConfig((currentConfiguration) => {
  const withTailwind = enableTailwind(currentConfiguration);
  const src = path.resolve(process.cwd(), "src");
  const alias = withTailwind.resolve?.alias;

  if (Array.isArray(alias)) {
    return {
      ...withTailwind,
      resolve: {
        ...withTailwind.resolve,
        alias: [...alias, { name: "@", alias: src }],
      },
    };
  }

  return {
    ...withTailwind,
    resolve: {
      ...withTailwind.resolve,
      alias: { ...alias, "@": src },
    },
  };
});
