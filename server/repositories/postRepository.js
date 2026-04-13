import { sql } from "../database.js";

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
 */
export async function listPosts() {
  const rows = await sql`
    SELECT id, title, content, featured_image, published_at, updated_at
    FROM posts ORDER BY published_at DESC
  `;
  return rows.map(mapPostRow);
}

/**
 * @param {number} id
 */
export async function findPostById(id) {
  const rows = await sql`
    SELECT id, title, content, featured_image, published_at, updated_at
    FROM posts WHERE id = ${id}
  `;
  const row = rows[0];
  return row ? mapPostRow(row) : null;
}

/**
 * @param {{ title: string, content: string, featuredImage: string | null | undefined }} input
 */
export async function createPost({ title, content, featuredImage }) {
  const now = new Date().toISOString();
  const rows = await sql`
    INSERT INTO posts (title, content, featured_image, published_at, updated_at)
    VALUES (${title.trim()}, ${content}, ${featuredImage ?? null}, ${now}, ${now})
    RETURNING id, title, content, featured_image, published_at, updated_at
  `;
  return mapPostRow(rows[0]);
}

/**
 * @param {number} id
 * @param {{ title: string, content: string, featuredImage: string | null | undefined }} input
 */
export async function updatePost(id, { title, content, featuredImage }) {
  const existing = await sql`SELECT id FROM posts WHERE id = ${id}`;
  if (!existing[0]) return null;
  const now = new Date().toISOString();
  const rows = await sql`
    UPDATE posts SET
      title = ${title.trim()},
      content = ${content},
      featured_image = ${featuredImage ?? null},
      updated_at = ${now}
    WHERE id = ${id}
    RETURNING id, title, content, featured_image, published_at, updated_at
  `;
  return rows[0] ? mapPostRow(rows[0]) : null;
}

/**
 * @param {number} id
 * @returns {Promise<boolean>} 是否删除成功
 */
export async function deletePost(id) {
  const rows = await sql`DELETE FROM posts WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}
