import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  fetchLoginPublicKey,
  encryptPasswordForLogin,
} from "@/lib/loginCrypto";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("请输入用户名和密码");
      return;
    }

    setSubmitting(true);
    try {
      const spki = await fetchLoginPublicKey();
      const passwordCipher = await encryptPasswordForLogin(password, spki);
      await apiFetch<{ user: { email: string } }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, passwordCipher }),
      });

      toast.success("登录成功！");
      setTimeout(() => {
        navigate("/");
      }, 800);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "登录失败");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e8eaed] flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-[460px]"
      >
        {/* Branding */}
        <div className="text-center mb-12">
          <h1 className="text-[32px] italic font-serif mb-1">芝言片语</h1>
          <div className="text-[11px] uppercase tracking-widest text-neutral-500">
            作者登录
          </div>
        </div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-lg p-10 shadow-sm"
        >
          <h2 className="text-[24px] mb-2">欢迎回来</h2>
          <p className="text-[13px] text-neutral-600 mb-8">
            请登录以继续书写你的故事。
          </p>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email/Username */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-neutral-500 mb-2">
                用户名
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#f5f6f8] border border-neutral-300 rounded text-[14px] outline-none focus:border-neutral-500 transition-colors placeholder:text-neutral-400"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-neutral-500 mb-2">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#f5f6f8] border border-neutral-300 rounded text-[14px] outline-none focus:border-neutral-500 transition-colors placeholder:text-neutral-400"
              />
            </div>

            {/* Remember Me & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
                />
                <span className="text-[13px] text-neutral-600">记住我</span>
              </label>
              <button
                type="button"
                className="text-[13px] text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                忘记密码？
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#4a5568] text-white text-[14px] rounded hover:bg-[#3a4558] transition-colors disabled:opacity-50"
            >
              {submitting ? "登录中…" : "登录"}
            </button>
          </form>

          {/* Additional Links */}
          <div className="mt-8 pt-6 border-t border-neutral-200 space-y-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-[13px] text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <ArrowLeft size={14} />
              <span className="underline">arrow_back</span>
              <span className="mx-1">—</span>
              <span>返回首页</span>
            </Link>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-8 text-center text-[12px] text-neutral-500">
          <div className="mb-1">芝言片语</div>
          <div>© 2026 芝言片语。保留所有权利。</div>
        </div>

        {/* Social Links */}
        <div className="mt-6 flex items-center justify-center gap-6 text-[12px] text-neutral-500">
          <a href="#" className="hover:text-neutral-900 transition-colors">
            Twitter
          </a>
          <a href="#" className="hover:text-neutral-900 transition-colors">
            Instagram
          </a>
          <a href="#" className="hover:text-neutral-900 transition-colors">
            RSS
          </a>
        </div>
      </motion.div>
    </div>
  );
}
