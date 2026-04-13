import { Link } from "react-router";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import img1 from "figma:asset/5d12f9bcfa6183a725486bfc54a32ebaadce2416.png";
import { Header } from "./Header";
import { apiFetch, type BlogPost } from "@/lib/api";

export function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<BlogPost[]>("/posts")
      .then(setPosts)
      .catch(() => toast.error("加载文章失败，请确认后端已启动"))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Header />

      <div className="max-w-[1400px] mx-auto px-40 py-16">
        {loading ? (
          <div className="text-[15px] text-neutral-500">加载中…</div>
        ) : posts.length > 0 ? (
          <>
            {/* Featured Article */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-16"
            >
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8">
                  <Link to={`/post/${posts[0].id}`} className="block group">
                    <h1 className="text-[64px] leading-[1.1] font-serif mb-8 group-hover:text-neutral-600 transition-colors line-clamp-2">
                      {posts[0].title}
                    </h1>

                    {posts[0].featuredImage && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="aspect-[16/10] overflow-hidden bg-neutral-100 mb-6"
                      >
                        <img
                          src={posts[0].featuredImage}
                          alt={posts[0].title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </motion.div>
                    )}

                    <div className="text-[13px] text-neutral-400 mb-4">
                      {new Date(posts[0].publishedAt).toLocaleDateString(
                        "zh-CN",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </div>

                    <div
                      className="tiptap text-[15px] text-neutral-600 leading-relaxed line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: posts[0].content }}
                    />

                    <div className="mt-4 text-[14px] text-neutral-900 group-hover:text-neutral-600 transition-colors">
                      阅读全文 →
                    </div>
                  </Link>
                </div>

                <div className="col-span-4">
                  <div className="sticky top-8">
                    <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-6">
                      最新文章
                    </div>
                    <article className="mb-8 pb-8 border-b border-neutral-200">
                      <p className="text-[13px] text-neutral-500 mb-3">
                        有时候我们需要慢下来，用心感受生活中那些微小但珍贵的时刻。
                      </p>
                    </article>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* All Articles Grid */}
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
                          <div className="text-[11px] text-neutral-400 mb-3">
                            {new Date(post.publishedAt).toLocaleDateString(
                              "zh-CN",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              },
                            )}
                          </div>
                          <h3 className="text-[22px] font-serif mb-3 leading-tight group-hover:text-neutral-600 transition-colors line-clamp-1">
                            {post.title}
                          </h3>
                          <div
                            className="tiptap text-[13px] text-neutral-600 leading-relaxed line-clamp-2"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                          />
                        </div>
                      </motion.article>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          // 默认欢迎内容
          <div className="grid">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="col-span-8"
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
                  className="aspect-[16/10] overflow-hidden bg-neutral-100 mb-8"
                >
                  <img
                    src="https://images.unsplash.com/photo-1759145086782-36b6922b6948?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw0fHxjb3p5JTIwcmVhZGluZyUyMGJvb2slMjBjb2ZmZWUlMjBuYXR1cmFsJTIwbGlnaHR8ZW58MXx8fHwxNzc1ODExMTE4fDA&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="书籍、咖啡与蜡烛的秋日静物"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </motion.div>

                <p className="text-[15px] text-neutral-600 leading-relaxed max-w-[600px]">
                  记录生活中的小确幸，那些容易被忽略的美好瞬间。
                  关于阅读、咖啡、午后的阳光，以及值得珍藏的思考碎片。
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
