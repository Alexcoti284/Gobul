// Gives the tests an empty, migrated PostgreSQL. Uses TEST_DATABASE_URL if it
// is set; otherwise starts a throwaway server, so Docker is not needed.
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  interface ProvidedContext {
    databaseUrl: string;
    uploadDir: string;
  }
}

const freePort = () =>
  new Promise<number>((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });

async function startServer(dir: string) {
  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  const port = await freePort();
  const server = new EmbeddedPostgres({
    databaseDir: path.join(dir, "postgres"),
    port,
    user: "test",
    password: "test",
    persistent: true, // removed below, with the rest
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    // macOS and Linux need some links that npm 12 does not let the package create.
    autoRehydrateSymlinks: true,
    onLog: () => {},
  });
  await server.initialise();
  await server.start();
  return { server, url: `postgresql://test:test@localhost:${port}/postgres` };
}

export default async function setup(project: TestProject) {
  const dir = await mkdtemp(path.join(tmpdir(), "fishing-tests-"));
  const embedded = process.env.TEST_DATABASE_URL
    ? null
    : await startServer(dir);
  const url = embedded?.url ?? process.env.TEST_DATABASE_URL!;

  const client = new Client(url);
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();

  project.provide("databaseUrl", url);
  project.provide("uploadDir", path.join(dir, "uploads"));

  return async () => {
    await embedded?.server.stop();
    // Windows takes a moment to let go of the files.
    await rm(dir, { recursive: true, force: true, maxRetries: 10 });
  };
}
