import { Link, useParams, useNavigate } from "react-router";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Header } from "./Header";
import { apiFetch, type BlogPost } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { Button } from "@/app/components/ui/button";

export function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/auth/me")
      .then(() => {
        if (!cancelled) setIsLoggedIn(true);
      })
      .catch(() => {
        if (!cancelled) setIsLoggedIn(false);
      });

    apiFetch<BlogPost>(`/posts/${id}`)
      .then((p) => {
        if (!cancelled) setPost(p);
      })
      .catch(() => {
        navigate("/");
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const performDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await apiFetch(`/posts/${id}`, { method: "DELETE" });
      toast.success("文章已删除");
      setDeleteDialogOpen(false);
      navigate("/blog");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "删除失败");
    } finally {
      setDeleting(false);
    }
  };

  if (!post) {
    return null;
  }

  const readingTime = Math.ceil(post.content.length / 500);

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这篇文章？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作无法撤销，文章将从博客中永久移除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>取消</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void performDelete()}
            >
              {deleting ? "删除中…" : "删除"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Header />

      <div className="max-w-[800px] mx-auto px-8 py-16">
        {/* Back Button & Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-8"
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[14px] text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft size={16} />
            返回博客
          </Link>

          {isLoggedIn && (
            <div className="flex items-center gap-3">
              <Link
                to={`/edit/${id}`}
                className="inline-flex items-center gap-2 px-4 py-2 text-[14px] text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded transition-colors"
              >
                <Edit size={16} />
                编辑
              </Link>
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-[14px] text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={16} />
                删除
              </button>
            </div>
          )}
        </motion.div>

        {/* Article Header */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-[56px] leading-[1.1] font-serif mb-8">
            {post.title}
          </h1>

          {/* Meta Info */}
          <div className="flex items-center gap-6 text-[13px] text-neutral-500 mb-12 pb-8 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              {new Date(post.publishedAt).toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          {/* Featured Image */}
          {post.featuredImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="aspect-[16/9] overflow-hidden bg-neutral-100 mb-12 rounded"
            >
              <img
                src={post.featuredImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          )}

          {/* Article Content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="prose prose-lg max-w-none"
          >
            <div
              className="tiptap text-[18px] leading-[1.8] text-neutral-800"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </motion.div>

          {/* Footer */}
          <div className="mt-16 pt-8 border-t border-neutral-200">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-[14px] text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <ArrowLeft size={16} />
              返回博客查看更多文章
            </Link>
          </div>
        </motion.article>
      </div>
    </div>
  );
}
