// Starts a real PostgreSQL for development on machines without Docker.
// Data lives in .data/postgres; stop it with Ctrl+C.
import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";

const dir = ".data/postgres";
const port = 5433;
const log: string[] = [];

const pg = new EmbeddedPostgres({
  databaseDir: dir,
  port,
  user: "app",
  password: "app",
  persistent: true,
  // Windows would otherwise pick a legacy code page.
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  // macOS and Linux need some links that npm 12 does not let the package create.
  autoRehydrateSymlinks: true,
  onLog: (message) => log.push(message.trim()),
});

const firstRun = !existsSync(`${dir}/PG_VERSION`);
if (firstRun) await pg.initialise();
try {
  await pg.start();
} catch {
  // The library does not say what went wrong; PostgreSQL does.
  console.error(log.join("\n"));
  console.error(`\nPostgreSQL could not start on port ${port}.`);
  process.exit(1);
}
if (firstRun) await pg.createDatabase("app");

console.log(`PostgreSQL ready: postgresql://app:app@localhost:${port}/app`);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await pg.stop();
    process.exit(0);
  });
}
