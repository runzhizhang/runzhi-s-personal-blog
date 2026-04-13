export interface BlogPost {
  id: number;
  title: string;
  content: string;
  featuredImage?: string | null;
  publishedAt: string;
  updatedAt?: string;
}

export function getToken(): string | null {
  return localStorage.getItem("blogToken");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("blogToken", token);
  else localStorage.removeItem("blogToken");
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    init?.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`/api${path}`, { ...init, headers });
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
