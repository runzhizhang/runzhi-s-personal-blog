import { Link, useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, getToken, setToken } from "@/lib/api";

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoggedIn(false);
      return;
    }
    apiFetch<{ user: { email: string } }>("/auth/me")
      .then(() => setIsLoggedIn(true))
      .catch(() => {
        setToken(null);
        setIsLoggedIn(false);
      });
  }, [location.pathname]);

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem("userEmail");
    setIsLoggedIn(false);
    toast.success("已退出登录");
    navigate("/");
  };

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="max-w-[1400px] mx-auto px-8 py-6 flex items-center justify-between">
        <Link to="/" className="text-[28px] italic font-serif">
          芝言片语
        </Link>
        <nav className="flex items-center gap-8">
          <Link to="/" className="text-[15px] text-neutral-900 hover:text-neutral-600 transition-colors">
            首页
          </Link>
          {isLoggedIn && (
            <Link to="/create" className="text-[15px] text-neutral-900 hover:text-neutral-600 transition-colors">
              写文章
            </Link>
          )}
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-[15px] text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <LogOut size={16} />
              退出
            </button>
          ) : (
            <Link to="/login" className="w-9 h-9 rounded-full bg-neutral-200 hover:bg-neutral-300 transition-colors flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-neutral-700">
                <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M4 17c0-3.5 2.5-6 6-6s6 2.5 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
