import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "dev-only-change-me-in-production";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

const COOKIE_NAME = "blogToken";

function readCookie(req, name) {
  const raw = req.headers.cookie;
  if (!raw) return null;
  const segments = raw.split(";");
  for (const seg of segments) {
    const s = seg.trim();
    const eq = s.indexOf("=");
    if (eq === -1) continue;
    const k = s.slice(0, eq);
    if (k === name) {
      try {
        return decodeURIComponent(s.slice(eq + 1));
      } catch {
        return s.slice(eq + 1);
      }
    }
  }
  return null;
}

/** 从 Cookie（blogToken）或 Authorization Bearer 读取 JWT */
export function getTokenFromRequest(req) {
  const fromCookie = readCookie(req, COOKIE_NAME);
  if (fromCookie) return fromCookie;
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.slice(7);
  }
  return null;
}

export function authMiddleware(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ message: "未登录或令牌无效" });
  }
  const payload = verifyToken(token);
  if (!payload || !payload.userId) {
    return res.status(401).json({ message: "未登录或令牌无效" });
  }
  req.user = { id: payload.userId, email: payload.email };
  next();
}

export { COOKIE_NAME };
