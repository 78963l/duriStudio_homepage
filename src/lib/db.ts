import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __duriPgPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  const sslFlag = (process.env.DATABASE_SSL ?? "").toLowerCase();
  const ssl =
    sslFlag === "" || sslFlag === "false" || sslFlag === "0"
      ? false
      : { rejectUnauthorized: false };
  return new Pool({
    connectionString,
    ssl,
    max: Number(process.env.DATABASE_POOL_MAX ?? 10),
  });
}

export const pool: Pool = global.__duriPgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.__duriPgPool = pool;
}
