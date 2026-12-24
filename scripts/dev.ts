// What "npm run dev" starts, all in one terminal: a real PostgreSQL, for
// computers without Docker, its migrations and Next.js. With "db" it leaves
// Next.js out. The data lives in .data/postgres.
import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";
import { Client } from "pg";

const dir = ".data/postgres";
const args = process.argv.slice(2);
const url = process.env.DATABASE_URL;
if (!url) throw new Error("Copy .env.example to .env first");

const log: string[] = [];
const server = new EmbeddedPostgres({
  databaseDir: dir,
  port: 5433,
  user: "app",
  password: "app",
  persistent: true,
  // Windows would otherwise pick a legacy code page.
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  // Does not wait for the disk after every change. A power cut could lose the
  // last second, which does not matter here.
  postgresFlags: ["-c", "synchronous_commit=off"],
  // macOS and Linux need some links that npm 12 does not let the package create.
  autoRehydrateSymlinks: true,
  onLog: (message) => log.push(message.trim()),
});

async function answers() {
  const client = new Client({
    connectionString: url,
    connectionTimeoutMillis: 3000,
  });
  try {
    await client.connect();
    await client.end();
    return true;
  } catch {
    return false;
  }
}

/** On Windows, a terminal that closes too soon can leave a piece of PostgreSQL
 *  asleep that keeps the port. Only the ones of this folder are closed. */
function clearLeftovers() {
  const script = `
    $own = (Join-Path (Get-Location) 'node_modules\\@embedded-postgres').ToLower()
    Get-CimInstance Win32_Process -Filter "Name='postgres.exe'" |
      Where-Object { "$($_.CommandLine)".Replace('/', '\\').ToLower().Contains($own) } |
      ForEach-Object { Stop-Process -Id $_.ProcessId -Force }`;
  execFileSync("powershell", ["-NoProfile", "-Command", script]);
}

async function startDatabase() {
  const isNew = !existsSync(`${dir}/PG_VERSION`);
  if (isNew) await server.initialise();
  try {
    await server.start();
  } catch {
    if (process.platform === "win32") clearLeftovers();
    await server.start().catch(() => {
      // The library does not say what went wrong; PostgreSQL does.
      throw new Error(`PostgreSQL could not start.\n${log.join("\n")}`);
    });
  }
  if (isNew) await server.createDatabase("app");
}

// With another address in .env, the database is not ours to start.
if (new URL(url).host === "localhost:5433" && !(await answers()))
  await startDatabase();
await import("./migrate");

if (args[0] === "db") {
  console.log(`PostgreSQL is ready on ${new URL(url).host}`);
} else {
  const next = "node_modules/next/dist/bin/next";
  const app = spawn(process.execPath, [next, "dev", ...args], {
    stdio: "inherit",
  });
  app.on("exit", (code) => {
    process.exitCode = code ?? 0;
    void server.stop();
  });
}
