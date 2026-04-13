import { Link } from "react-router";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Header } from "./Header";
import { apiFetch, type BlogPost } from "@/lib/api";

function HomeHero({ showEnterBlog }: { showEnterBlog: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="mb-12">
        <h1 className="text-[64px] leading-[1.1] font-serif mb-12">
          在平凡的日子里
          <br />
          寻找<em>诗意</em>。
        </h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="aspect-[16/10] overflow-hidden bg-neutral-100 mb-8 border-2 border-neutral-200 rounded-lg"
        >
          <img
            src="https://images.unsplash.com/photo-1759145086782-36b6922b6948?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw0fHxjb3p5JTIwcmVhZGluZyUyMGJvb2slMjBjb2ZmZWUlMjBuYXR1cmFsJTIwbGlnaHR8ZW58MXx8fHwxNzc1ODExMTE4fDA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="书籍、咖啡与蜡烛的秋日静物"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </motion.div>

        <p className="text-[15px] text-neutral-600 leading-relaxed max-w-[600px] mb-10">
          记录生活中的小确幸，那些容易被忽略的美好瞬间。
          关于阅读、咖啡、午后的阳光，以及值得珍藏的思考碎片。
        </p>

        {showEnterBlog && (
          <Link
            to="/blog"
            className="inline-flex text-[15px] text-neutral-900 border-b border-neutral-900 pb-0.5 hover:text-neutral-600 hover:border-neutral-600 transition-colors"
          >
            进入博客 →
          </Link>
        )}
      </div>
    </motion.div>
  );
}

export function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<BlogPost[]>("/posts")
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error("加载文章失败，请确认后端已启动"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Header />

      <div className="max-w-[1400px] mx-auto px-40 py-16">
        <HomeHero showEnterBlog={!loading && posts.length > 0} />

        {loading && (
          <div className="text-[15px] text-neutral-500 mt-8">加载中…</div>
        )}

        {!loading && posts.length === 0 && (
          <p className="text-[15px] text-neutral-500 mt-8">
            暂无文章，稍后再来看看吧。
          </p>
        )}
      </div>
    </div>
  );
}
