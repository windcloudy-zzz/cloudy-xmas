import { build } from "esbuild";
await build({
  entryPoints: ["src/entry.tsx"],
  outfile: "public/tree.js",
  bundle: true,
  minify: true,
  target: "es2020",
  format: "esm",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  external: ["/fonts/*", "/*.webp", "/*.png", "/*.svg"],
  logLevel: "info",
});
