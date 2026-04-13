export interface BlogPost {
  id: number;
  title: string;
  content: string;
  featuredImage?: string | null;
  publishedAt: string;
  updatedAt?: string;
}

/**
 * 登录态由服务端 httpOnly Cookie（blogToken）保存，需携带 cookie。
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (
    init?.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: "include",
    headers,
  });
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }
  if (!res.ok) {
    const msg =
      (data as { message?: string })?.message ||
      res.statusText ||
      "请求失败";
    throw new Error(msg);
  }
  return data as T;
}

/** 清除服务端登录 Cookie */
export async function logoutSession(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    /* 忽略 */
  }
}
