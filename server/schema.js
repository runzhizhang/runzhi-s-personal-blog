import bcrypt from "bcryptjs";
import "dotenv/config";
import { sql } from "./database.js";

/**
 * 建表、默认管理员、草稿占位行。应在进程启动时调用一次。
 */
export async function initSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      featured_image TEXT,
      published_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS draft (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      featured_image TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const countRows = await sql`SELECT COUNT(*)::int AS c FROM users`;
  const count = countRows[0]?.c ?? 0;
  if (count === 0) {
    const email = process.env.ADMIN_EMAIL || "zinnia";
    const password = process.env.ADMIN_PASSWORD || "zinnia";
    const passwordHash = bcrypt.hashSync(password, 10);
    await sql`
      INSERT INTO users (email, password_hash) VALUES (${email}, ${passwordHash})
    `;
    console.log(
      `[blog] 已创建默认管理员账号: ${email}（请在生产环境修改密码并设置 ADMIN_EMAIL / ADMIN_PASSWORD）`,
    );
  }

  const adminSyncOff =
    process.env.ADMIN_SYNC === "false" || process.env.ADMIN_SYNC === "0";
  if (!adminSyncOff) {
    const rows = await sql`SELECT id FROM users ORDER BY id LIMIT 1`;
    const row = rows[0];
    if (row) {
      const email = process.env.ADMIN_EMAIL || "zinnia";
      const password = process.env.ADMIN_PASSWORD || "zinnia";
      const passwordHash = bcrypt.hashSync(password, 10);
      await sql`
        UPDATE users SET email = ${email}, password_hash = ${passwordHash}
        WHERE id = ${row.id}
      `;
    }
  }

  await sql`
    INSERT INTO draft (id, title, content, featured_image, updated_at)
    SELECT 1, '', '', NULL, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM draft WHERE id = 1)
  `;
}
