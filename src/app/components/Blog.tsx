import { Link } from "react-router";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Header } from "./Header";
import { apiFetch, type BlogPost } from "@/lib/api";

export function Blog() {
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
        {loading ? (
          <div className="text-[15px] text-neutral-500">加载中…</div>
        ) : posts.length === 0 ? (
          <p className="text-[15px] text-neutral-500">暂无文章，稍后再来看看吧。</p>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-16"
            >
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-4">
                  <div className="sticky top-8">
                    <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-6">
                      最新文章
                    </div>
                    <article className="mb-8 pr-8 border-r border-neutral-200">
                      <p className="text-[13px] text-neutral-500 mb-3">
                        有时候我们需要慢下来，用心感受生活中那些微小但珍贵的时刻。
                      </p>
                    </article>
                  </div>
                </div>
                <div className="col-span-8">
                  <Link to={`/post/${posts[0].id}`} className="block group">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className="aspect-[16/10] overflow-hidden bg-neutral-100 mb-8"
                    >
                      {posts[0].featuredImage ? (
                        <img
                          src={posts[0].featuredImage}
                          alt={posts[0].title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200">
                          <span className="text-neutral-300 text-[72px] font-serif italic">
                            {posts[0].title.charAt(0)}
                          </span>
                        </div>
                      )}
                    </motion.div>

                    <h1 className="text-[64px] leading-[1.1] font-serif group-hover:text-neutral-600 transition-colors line-clamp-3">
                      {posts[0].title}
                    </h1>
                  </Link>
                </div>
              </div>
            </motion.div>

            {posts.length > 1 && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-[32px] font-serif">全部文章</h2>
                  <div className="text-[13px] text-neutral-500">
                    共 {posts.length} 篇
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-8">
                  {posts.slice(1).map((post, index) => (
                    <Link key={post.id} to={`/post/${post.id}`}>
                      <motion.article
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 * index }}
                        className="bg-white hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer h-full"
                      >
                        {post.featuredImage ? (
                          <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                            <img
                              src={post.featuredImage}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        ) : (
                          <div className="aspect-[4/3] bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center">
                            <div className="text-neutral-300 text-[48px] font-serif italic">
                              {post.title.charAt(0)}
                            </div>
                          </div>
                        )}

                        <div className="p-6">
                          <h3 className="text-[22px] font-serif leading-tight group-hover:text-neutral-600 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                        </div>
                      </motion.article>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
