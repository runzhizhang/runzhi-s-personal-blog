import { getDb } from "../database.js";

/**
 * @returns {{ id: number, email: string, password_hash: string } | undefined}
 */
export function findUserByEmail(email) {
  const db = getDb();
  return db
    .prepare(
      "SELECT id, email, password_hash FROM users WHERE email = ?"
    )
    .get(String(email).trim());
}
