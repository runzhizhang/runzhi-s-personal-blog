/**
 * 使用服务端下发的 RSA 公钥（SPKI base64）对密码做 RSA-OAEP（SHA-256），与服务端 loginCrypto.js 对应。
 */
export async function fetchLoginPublicKey(): Promise<string> {
  const res = await fetch("/api/auth/login-key");
  if (!res.ok) {
    throw new Error("无法获取登录公钥");
  }
  const data = (await res.json()) as { publicKey: string };
  if (!data.publicKey) {
    throw new Error("无效的登录公钥");
  }
  return data.publicKey;
}

export async function encryptPasswordForLogin(
  plain: string,
  spkiBase64: string,
): Promise<string> {
  const binary = atob(spkiBase64);
  const der = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    der[i] = binary.charCodeAt(i);
  }
  const key = await crypto.subtle.importKey(
    "spki",
    der,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"],
  );
  const enc = await crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    key,
    new TextEncoder().encode(plain),
  );
  const bytes = new Uint8Array(enc);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return btoa(out);
}
