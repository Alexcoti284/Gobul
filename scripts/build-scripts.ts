// Bundles the scripts that also run in production and leaves them next to the
// server, so that the Docker image needs neither tsx nor the source code.
import { build } from "esbuild";

await build({
  entryPoints: ["scripts/migrate.ts", "scripts/seed.ts", "scripts/admin.ts"],
  outdir: ".next/standalone",
  outExtension: { ".js": ".mjs" },
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  conditions: ["react-server"], // what makes "server-only" harmless
  external: ["sharp", "pg-native"],
  banner: {
    js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
  },
  logLevel: "warning",
});
