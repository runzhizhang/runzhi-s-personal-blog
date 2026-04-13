import { Link, useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import { useState, useEffect, useRef } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { Header } from "./Header";
import {
  Bold,
  Italic,
  List,
  Link as LinkIcon,
  Quote,
  Image as ImageIcon,
  Code,
} from "lucide-react";
import { toast } from "sonner";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TiptapImage from "@tiptap/extension-image";
import { apiFetch, type BlogPost } from "@/lib/api";

export function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authOk, setAuthOk] = useState(false);
  const baselineRef = useRef<{
    title: string;
    featuredImage: string | null;
    contentHtml: string;
  } | null>(null);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "在此开始你的故事...",
      }),
      TiptapImage.configure({
        inline: true,
        allowBase64: true,
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "tiptap w-full min-h-[400px] text-[16px] leading-relaxed bg-transparent outline-none",
      },
    },
  });

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setAuthOk(false);
      try {
        await apiFetch("/auth/me");
        if (!cancelled) setAuthOk(true);
      } catch {
        toast.error("请先登录");
        navigate("/login");
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
  }, [id]);

  useEffect(() => {
    if (!authOk || !editor || !id) return;
    const postId = Number(id);
    if (!Number.isFinite(postId)) {
      toast.error("无效的文章");
      navigate("/");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const post = await apiFetch<BlogPost>(`/posts/${postId}`);
        if (cancelled) return;
        setTitle(post.title);
        setFeaturedImage(post.featuredImage ?? null);
        editor.commands.setContent(post.content);
        baselineRef.current = {
          title: post.title,
          featuredImage: post.featuredImage ?? null,
          contentHtml: editor.getHTML(),
        };
        setIsLoading(false);
      } catch {
        toast.error("文章不存在");
        navigate("/");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authOk, id, navigate, editor]);

  const handleSaveDraft = async () => {
    const content = editor?.getText() || "";

    if (!title && !content) {
      toast.error("请至少输入标题或内容");
      return;
    }

    setIsSaving(true);
    try {
      await apiFetch("/draft", {
        method: "PUT",
        body: JSON.stringify({
          title,
          content: editor?.getHTML() || "",
          featuredImage,
        }),
      });
      setLastSaved(new Date());
      baselineRef.current = {
        title,
        featuredImage,
        contentHtml: editor?.getHTML() || "",
      };
      toast.success("草稿已保存");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async () => {
    const content = editor?.getText() || "";

    if (!title) {
      toast.error("请输入文章标题");
      return;
    }

    if (!content) {
      toast.error("请输入文章内容");
      return;
    }

    setIsSaving(true);
    try {
      await apiFetch<BlogPost>(`/posts/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          content: editor?.getHTML() || "",
          featuredImage,
        }),
      });
      toast.success("文章更新成功！");
      setTimeout(() => {
        navigate(`/post/${id}`);
      }, 1000);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "更新失败");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFeaturedImage(e.target?.result as string);
        toast.success("图片已添加");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInsertImage = () => {
    const imageInput = document.getElementById(
      "contentImageUpload",
    ) as HTMLInputElement;
    imageInput?.click();
  };

  const handleContentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("图片大小不能超过 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        if (editor) {
          editor.chain().focus().setImage({ src: imageUrl }).run();
          toast.success("图片已插入");
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const isDirty = () => {
    if (!editor || !baselineRef.current) return false;
    const b = baselineRef.current;
    return (
      title !== b.title ||
      featuredImage !== b.featuredImage ||
      editor.getHTML() !== b.contentHtml
    );
  };

  const handleCancel = () => {
    if (isDirty()) {
      setLeaveDialogOpen(true);
      return;
    }
    if (id) navigate(`/post/${id}`);
    else navigate("/blog");
  };

  const confirmLeave = () => {
    setLeaveDialogOpen(false);
    if (id) navigate(`/post/${id}`);
    else navigate("/blog");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f6f8] flex items-center justify-center">
        <div className="text-neutral-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      <AlertDialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>离开编辑？</AlertDialogTitle>
            <AlertDialogDescription>
              已修改的内容尚未保存，离开后将丢失这些修改。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>继续编辑</AlertDialogCancel>
            <AlertDialogAction onClick={confirmLeave}>离开</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Header />

      <div className="max-w-[1000px] mx-auto px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Status Bar */}
          <div className="flex items-center justify-between mb-12">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                编辑文章
              </div>
              <div className="text-[13px] text-neutral-500">
                {lastSaved
                  ? `保存于 ${lastSaved.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`
                  : "未保存"}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="px-5 py-2.5 text-[14px] text-neutral-500 hover:text-neutral-800 transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="px-5 py-2.5 text-[14px] text-neutral-600 hover:text-neutral-900 transition-colors disabled:opacity-50"
              >
                {isSaving ? "保存中..." : "保存草稿"}
              </button>
              <button
                type="button"
                onClick={handleUpdate}
                disabled={isSaving}
                className="px-6 py-2.5 bg-[#4a5568] text-white text-[14px] rounded hover:bg-[#3a4558] transition-colors disabled:opacity-50"
              >
                {isSaving ? "更新中..." : "更新文章"}
              </button>
            </div>
          </div>

          {/* Title Input */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入文章标题..."
            className="w-full text-[56px] font-serif leading-tight mb-8 bg-transparent border-none outline-none placeholder:text-neutral-300"
          />

          {/* Featured Image Area */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="aspect-[16/9] border-2 border-dashed border-neutral-300 rounded bg-[#e8eaed] mb-8 flex flex-col items-center justify-center cursor-pointer hover:border-neutral-400 transition-colors overflow-hidden relative"
            onClick={() => document.getElementById("imageUpload")?.click()}
          >
            {featuredImage ? (
              <>
                <img
                  src={featuredImage}
                  alt="特色图片"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFeaturedImage(null);
                    toast.info("图片已移除");
                  }}
                  className="absolute top-4 right-4 bg-white/90 hover:bg-white px-3 py-1.5 rounded text-[13px] text-neutral-700"
                >
                  移除图片
                </button>
              </>
            ) : (
              <>
                <div className="text-neutral-400 mb-3">
                  <ImageIcon size={48} strokeWidth={1.5} />
                </div>
                <div className="text-[14px] text-neutral-500">添加封面图片</div>
              </>
            )}
            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </motion.div>
        </motion.div>

        {editor && (
          <div className="sticky top-[var(--site-header-height)] z-20 -mx-8 px-8 flex flex-wrap items-center gap-1 border-b border-neutral-200 bg-[#f5f6f8]/95 py-3 mb-6 backdrop-blur-sm supports-[backdrop-filter]:bg-[#f5f6f8]/80">
              <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("bold") ? "bg-neutral-200" : ""
                }`}
                title="加粗"
              >
                <Bold size={18} strokeWidth={2} className="text-neutral-600" />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("italic") ? "bg-neutral-200" : ""
                }`}
                title="斜体"
              >
                <Italic
                  size={18}
                  strokeWidth={2}
                  className="text-neutral-600"
                />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("bulletList") ? "bg-neutral-200" : ""
                }`}
                title="列表"
              >
                <List size={18} strokeWidth={2} className="text-neutral-600" />
              </button>
              <button
                onClick={() => {
                  const url = window.prompt("输入链接地址:");
                  if (url) {
                    editor.chain().focus().setLink({ href: url }).run();
                  }
                }}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("link") ? "bg-neutral-200" : ""
                }`}
                title="链接"
              >
                <LinkIcon
                  size={18}
                  strokeWidth={2}
                  className="text-neutral-600"
                />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("blockquote") ? "bg-neutral-200" : ""
                }`}
                title="引用"
              >
                <Quote size={18} strokeWidth={2} className="text-neutral-600" />
              </button>
              <div className="w-px h-6 bg-neutral-300 mx-2" />
              <button
                onClick={handleInsertImage}
                className="p-2.5 hover:bg-neutral-200 rounded transition-colors"
                title="插入图片"
              >
                <ImageIcon
                  size={18}
                  strokeWidth={2}
                  className="text-neutral-600"
                />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                className={`p-2.5 hover:bg-neutral-200 rounded transition-colors ${
                  editor.isActive("codeBlock") ? "bg-neutral-200" : ""
                }`}
                title="代码块"
              >
                <Code size={18} strokeWidth={2} className="text-neutral-600" />
              </button>
          </div>
        )}

        <input
          id="contentImageUpload"
          type="file"
          accept="image/*"
          onChange={handleContentImageUpload}
          className="hidden"
        />

        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
