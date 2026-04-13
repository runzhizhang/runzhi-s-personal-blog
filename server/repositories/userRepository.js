import { sql } from "../database.js";

/**
 * @returns {Promise<{ id: number, email: string, password_hash: string } | undefined>}
 */
export async function findUserByEmail(email) {
  const rows = await sql`
    SELECT id, email, password_hash FROM users WHERE email = ${String(email).trim()}
  `;
  return rows[0];
}
