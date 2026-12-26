import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { transformAsync } from "@babel/core";

/** Solid's JSX is compiled by its own compiler, so `*.solid.jsx` skips esbuild's transform. */
export function solidJsx() {
  return {
    name: "solid-jsx",
    setup(build) {
      build.onLoad({ filter: /\.solid\.jsx$/ }, async ({ path }) => {
        const { code } = await transformAsync(await readFile(path, "utf8"), {
          filename: path,
          babelrc: false,
          configFile: false,
          plugins: ["@solidjs/babel-plugin"],
        });
        return { contents: code, loader: "js" };
      });
    },
  };
}

/** Older packages import "./file" without an extension, which Lume's own loader doesn't resolve. */
export function extensionlessPackages() {
  return {
    name: "extensionless-packages",
    setup(build) {
      build.onResolve({ filter: /^\.\.?\// }, ({ path, importer }) => {
        if (!importer.includes("node_modules") || /\.[cm]?js$/.test(path)) return;
        return { path: createRequire(importer).resolve(path) };
      });
    },
  };
}
