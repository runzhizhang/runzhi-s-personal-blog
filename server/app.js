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

/**
 * 创建 Express 应用。
 * @param {{ serveStatic?: boolean }} options
 *   serveStatic: 为 true 时托管 dist 并做 SPA 回退（生产环境 `npm start` 使用）
 */
export function createApp(options = {}) {
  const { serveStatic = false } = options;

  initSchema();

  const app = express();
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

  app.post("/api/auth/login", (req, res) => {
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
    const user = findUserByEmail(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ message: "用户名或密码错误" });
    }
    const token = signToken({ userId: user.id, email: user.email });
    res.cookie(COOKIE_NAME, token, authCookieOptions);
    res.json({
      user: { email: user.email },
    });
  });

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

  app.get("/api/posts", (_req, res) => {
    res.json(listPosts());
  });

  app.get("/api/posts/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "无效的文章 ID" });
    }
    const post = findPostById(id);
    if (!post) {
      return res.status(404).json({ message: "文章不存在" });
    }
    res.json(post);
  });

  app.post("/api/posts", authMiddleware, (req, res) => {
    const { title, content, featuredImage } = req.body || {};
    if (!title || typeof title !== "string") {
      return res.status(400).json({ message: "请输入文章标题" });
    }
    if (content == null || typeof content !== "string") {
      return res.status(400).json({ message: "请输入文章内容" });
    }
    const post = createPost({ title, content, featuredImage });
    res.status(201).json(post);
  });

  app.put("/api/posts/:id", authMiddleware, (req, res) => {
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
    const post = updatePost(id, { title, content, featuredImage });
    if (!post) {
      return res.status(404).json({ message: "文章不存在" });
    }
    res.json(post);
  });

  app.delete("/api/posts/:id", authMiddleware, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "无效的文章 ID" });
    }
    const ok = deletePost(id);
    if (!ok) {
      return res.status(404).json({ message: "文章不存在" });
    }
    res.status(204).send();
  });

  app.get("/api/draft", authMiddleware, (_req, res) => {
    res.json(getDraft());
  });

  app.put("/api/draft", authMiddleware, (req, res) => {
    const { title, content, featuredImage } = req.body || {};
    res.json(saveDraft({ title, content, featuredImage }));
  });

  if (serveStatic) {
    const dist = path.join(__dirname, "..", "dist");
    app.use(express.static(dist));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(dist, "index.html"));
    });
  }

  return app;
}
