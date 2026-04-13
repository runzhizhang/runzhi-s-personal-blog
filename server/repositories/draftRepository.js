import { sql } from "../database.js";

/**
 * 全局单条草稿（id=1）。
 */
export async function getDraft() {
  const rows = await sql`
    SELECT title, content, featured_image, updated_at
    FROM draft WHERE id = 1
  `;
  const row = rows[0];
  if (!row) {
    return {
      title: "",
      content: "",
      featuredImage: null,
      updatedAt: null,
    };
  }
  return {
    title: row.title,
    content: row.content,
    featuredImage: row.featured_image,
    updatedAt: row.updated_at,
  };
}

/**
 * @param {{ title?: string, content?: string, featuredImage: string | null | undefined }} input
 * @returns {Promise<{ ok: true, updatedAt: string }>}
 */
export async function saveDraft({ title, content, featuredImage }) {
  const now = new Date().toISOString();
  await sql`
    UPDATE draft SET
      title = ${typeof title === "string" ? title : ""},
      content = ${typeof content === "string" ? content : ""},
      featured_image = ${featuredImage ?? null},
      updated_at = ${now}
    WHERE id = 1
  `;
  return { ok: true, updatedAt: now };
}
