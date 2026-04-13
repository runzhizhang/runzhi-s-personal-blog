import bcrypt from "bcryptjs";
import "dotenv/config";
import { getDb } from "./database.js";

/**
 * 建表、默认管理员、草稿占位行。应在进程启动时调用一次。
 */
export function initSchema() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      featured_image TEXT,
      published_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS draft (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      featured_image TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const count = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  if (count === 0) {
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_PASSWORD || "changeme";
    const passwordHash = bcrypt.hashSync(password, 10);
    db.prepare(
      "INSERT INTO users (email, password_hash) VALUES (?, ?)"
    ).run(email, passwordHash);
    console.log(
      `[blog] 已创建默认管理员账号: ${email}（请在生产环境修改密码并设置 ADMIN_EMAIL / ADMIN_PASSWORD）`
    );
  }

  const draftRow = db.prepare("SELECT id FROM draft WHERE id = 1").get();
  if (!draftRow) {
    db.prepare(
      `INSERT INTO draft (id, title, content, featured_image, updated_at)
       VALUES (1, '', '', NULL, datetime('now'))`
    ).run();
  }
}
