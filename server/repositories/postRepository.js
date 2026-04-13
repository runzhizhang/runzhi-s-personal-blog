import { getDb } from "../database.js";

function mapPostRow(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    featuredImage: row.featured_image,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

/**
 * 全部文章，按发布时间倒序。
 * @returns {ReturnType<typeof mapPostRow>[]}
 */
export function listPosts() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, title, content, featured_image, published_at, updated_at
       FROM posts ORDER BY published_at DESC`
    )
    .all();
  return rows.map(mapPostRow);
}

/**
 * @param {number} id
 * @returns {ReturnType<typeof mapPostRow> | null}
 */
export function findPostById(id) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, title, content, featured_image, published_at, updated_at
       FROM posts WHERE id = ?`
    )
    .get(id);
  return row ? mapPostRow(row) : null;
}

/**
 * @param {{ title: string, content: string, featuredImage: string | null | undefined }} input
 */
export function createPost({ title, content, featuredImage }) {
  const db = getDb();
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO posts (title, content, featured_image, published_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(title.trim(), content, featuredImage ?? null, now, now);
  return findPostById(Number(info.lastInsertRowid));
}

/**
 * @param {number} id
 * @param {{ title: string, content: string, featuredImage: string | null | undefined }} input
 * @returns {ReturnType<typeof mapPostRow> | null}
 */
export function updatePost(id, { title, content, featuredImage }) {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM posts WHERE id = ?").get(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE posts SET title = ?, content = ?, featured_image = ?, updated_at = ?
     WHERE id = ?`
  ).run(title.trim(), content, featuredImage ?? null, now, id);
  return findPostById(id);
}

/**
 * @param {number} id
 * @returns {boolean} 是否删除成功
 */
export function deletePost(id) {
  const db = getDb();
  const info = db.prepare("DELETE FROM posts WHERE id = ?").run(id);
  return info.changes > 0;
}
