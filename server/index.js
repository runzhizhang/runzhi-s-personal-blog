import "dotenv/config";
import { createApp } from "./app.js";

const PORT = Number(process.env.PORT) || 8787;
const isProd = process.env.NODE_ENV === "production";

const app = await createApp({ serveStatic: isProd });

app.listen(PORT, () => {
  console.log(`[blog] 服务运行于 http://localhost:${PORT}`);
  if (isProd) {
    console.log(`[blog] 已托管前端构建目录 dist，与 /api 同域`);
  } else {
    console.log(`[blog] 仅 API；开发时前端请用 Vite（npm run dev）同进程挂载`);
  }
});
