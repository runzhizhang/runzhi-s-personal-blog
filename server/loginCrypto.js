import crypto from "crypto";

let cached = null;

function ensureKeys() {
  if (!cached) {
    const pem = process.env.LOGIN_RSA_PRIVATE_KEY;
    if (pem) {
      const privateKeyPem = pem.replace(/\\n/g, "\n");
      const privateKey = crypto.createPrivateKey(privateKeyPem);
      const publicKeyPem = crypto
        .createPublicKey(privateKey)
        .export({ type: "spki", format: "pem" })
        .toString();
      cached = { publicKeyPem, privateKeyPem };
    } else {
      const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: { type: "spki", format: "pem" },
        privateKeyEncoding: { type: "pkcs8", format: "pem" },
      });
      cached = { publicKeyPem: publicKey, privateKeyPem: privateKey };
    }
  }
  return cached;
}

/** SPKI DER 的 base64，供浏览器 Web Crypto 导入 */
export function getPublicSpkiBase64() {
  const { publicKeyPem } = ensureKeys();
  const der = crypto.createPublicKey(publicKeyPem).export({
    type: "spki",
    format: "der",
  });
  return Buffer.from(der).toString("base64");
}

/**
 * 解密登录请求中的密码（RSA-OAEP + SHA-256，与浏览器 crypto.subtle 一致）
 * @param {string} base64Cipher
 * @returns {string} 明文密码
 */
export function decryptLoginPassword(base64Cipher) {
  const { privateKeyPem } = ensureKeys();
  const buf = Buffer.from(base64Cipher, "base64");
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    buf,
  );
  return decrypted.toString("utf8");
}
