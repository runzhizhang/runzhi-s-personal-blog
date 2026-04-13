import { getDb } from "../database.js";

/**
 * 全局单条草稿（id=1）。
 * @returns {{ title: string, content: string, featuredImage: string | null, updatedAt: string | null }}
 */
export function getDraft() {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT title, content,
              featured_image AS featuredImage,
              updated_at AS updatedAt
       FROM draft WHERE id = 1`
    )
    .get();
  return (
    row || {
      title: "",
      content: "",
      featuredImage: null,
      updatedAt: null,
    }
  );
}

/**
 * @param {{ title?: string, content?: string, featuredImage: string | null | undefined }} input
 * @returns {{ ok: true, updatedAt: string }}
 */
export function saveDraft({ title, content, featuredImage }) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE draft SET title = ?, content = ?, featured_image = ?, updated_at = ?
     WHERE id = 1`
  ).run(
    typeof title === "string" ? title : "",
    typeof content === "string" ? content : "",
    featuredImage ?? null,
    now
  );
  return { ok: true, updatedAt: now };
}
