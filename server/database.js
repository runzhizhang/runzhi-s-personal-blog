import { neon } from "@neondatabase/serverless";

function getConnectionString() {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL;
}

let _sql;

/**
 * Neon serverless（与 Vercel Postgres 连接串兼容）。
 * 本地与 Vercel 均使用 `POSTGRES_URL`（或 Neon 常用的 `DATABASE_URL`）。
 */
export function sql(strings, ...values) {
  if (!_sql) {
    const url = getConnectionString();
    if (!url) {
      throw new Error(
        "缺少 POSTGRES_URL 或 DATABASE_URL，请在 .env 或 Vercel 环境变量中配置 Postgres 连接串",
      );
    }
    _sql = neon(url);
  }
  return _sql(strings, ...values);
}
