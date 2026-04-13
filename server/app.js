import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { initSchema } from "./schema.js";
import { signToken, authMiddleware, COOKIE_NAME } from "./auth.js";
import { findUserByEmail } from "./repositories/userRepository.js";
import {
  listPosts,
  findPostById,
  createPost,
  updatePost,
  deletePost,
} from "./repositories/postRepository.js";
import { getDraft, saveDraft } from "./repositories/draftRepository.js";
import {
  getPublicSpkiBase64,
  decryptLoginPassword,
} from "./loginCrypto.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function errorHandler(err, _req, res, _next) {
  console.error(err);
  res.status(500).json({ message: "服务器错误" });
}

/**
 * 创建 Express 应用。
 * @param {{ serveStatic?: boolean }} options
 *   serveStatic: 为 true 时托管 dist 并做 SPA 回退（生产环境 `npm start` 使用）
 */
export async function createApp(options = {}) {
  const { serveStatic = false } = options;

  await initSchema();

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.LOGIN_RSA_PRIVATE_KEY
  ) {
    throw new Error(
      "生产环境必须设置 LOGIN_RSA_PRIVATE_KEY（多实例下登录 RSA 密钥需固定，见 .env.example）",
    );
  }

  const app = express();
  /** Vercel / 反向代理后需信任 X-Forwarded-*，否则 secure Cookie 与 req.secure 可能错误 */
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "15mb" }));

  const authCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  /** 登录用 RSA 公钥（SPKI base64），前端用于加密密码后再 POST /auth/login */
  app.get("/api/auth/login-key", (_req, res) => {
    res.json({ publicKey: getPublicSpkiBase64() });
  });

  app.post(
    "/api/auth/login",
    asyncHandler(async (req, res) => {
      const { email, passwordCipher } = req.body || {};
      if (!email || typeof email !== "string") {
        return res.status(400).json({ message: "请输入用户名" });
      }
      if (!passwordCipher || typeof passwordCipher !== "string") {
        return res.status(400).json({ message: "缺少加密后的密码" });
      }
      let password;
      try {
        password = decryptLoginPassword(passwordCipher);
      } catch {
        return res.status(400).json({ message: "密码解密失败，请重试" });
      }
      if (!password) {
        return res.status(400).json({ message: "请输入密码" });
      }
      const user = await findUserByEmail(email);
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ message: "用户名或密码错误" });
      }
      const token = signToken({ userId: user.id, email: user.email });
      res.cookie(COOKIE_NAME, token, authCookieOptions);
      res.json({
        user: { email: user.email },
      });
    }),
  );

  app.post("/api/auth/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    res.json({ ok: true });
  });

  app.get("/api/auth/me", authMiddleware, (req, res) => {
    res.json({ user: { email: req.user.email } });
  });

  app.get(
    "/api/posts",
    asyncHandler(async (_req, res) => {
      res.json(await listPosts());
    }),
  );

  app.get(
    "/api/posts/:id",
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        return res.status(400).json({ message: "无效的文章 ID" });
      }
      const post = await findPostById(id);
      if (!post) {
        return res.status(404).json({ message: "文章不存在" });
      }
      res.json(post);
    }),
  );

  app.post(
    "/api/posts",
    authMiddleware,
    asyncHandler(async (req, res) => {
      const { title, content, featuredImage } = req.body || {};
      if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "请输入文章标题" });
      }
      if (content == null || typeof content !== "string") {
        return res.status(400).json({ message: "请输入文章内容" });
      }
      const post = await createPost({ title, content, featuredImage });
      res.status(201).json(post);
    }),
  );

  app.put(
    "/api/posts/:id",
    authMiddleware,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        return res.status(400).json({ message: "无效的文章 ID" });
      }
      const { title, content, featuredImage } = req.body || {};
      if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "请输入文章标题" });
      }
      if (content == null || typeof content !== "string") {
        return res.status(400).json({ message: "请输入文章内容" });
      }
      const post = await updatePost(id, { title, content, featuredImage });
      if (!post) {
        return res.status(404).json({ message: "文章不存在" });
      }
      res.json(post);
    }),
  );

  app.delete(
    "/api/posts/:id",
    authMiddleware,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        return res.status(400).json({ message: "无效的文章 ID" });
      }
      const ok = await deletePost(id);
      if (!ok) {
        return res.status(404).json({ message: "文章不存在" });
      }
      res.status(204).send();
    }),
  );

  app.get(
    "/api/draft",
    authMiddleware,
    asyncHandler(async (_req, res) => {
      res.json(await getDraft());
    }),
  );

  app.put(
    "/api/draft",
    authMiddleware,
    asyncHandler(async (req, res) => {
      const { title, content, featuredImage } = req.body || {};
      res.json(await saveDraft({ title, content, featuredImage }));
    }),
  );

  if (serveStatic) {
    const dist = path.join(__dirname, "..", "dist");
    app.use(express.static(dist));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(dist, "index.html"));
    });
  }

  app.use(errorHandler);

  return app;
}
