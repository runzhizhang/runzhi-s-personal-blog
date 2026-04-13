import { createApp } from "../server/app.js";

const app = await createApp({ serveStatic: false });
export default app;
