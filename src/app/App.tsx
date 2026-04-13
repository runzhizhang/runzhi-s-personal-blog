import { BrowserRouter, Routes, Route } from "react-router";
import { Toaster } from "sonner";
import { Home } from "./components/Home";
import { Blog } from "./components/Blog";
import { CreatePost } from "./components/CreatePost";
import { Login } from "./components/Login";
import { PostDetail } from "./components/PostDetail";
import { EditPost } from "./components/EditPost";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/create" element={<CreatePost />} />
        <Route path="/login" element={<Login />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/edit/:id" element={<EditPost />} />
      </Routes>
    </BrowserRouter>
  );
}