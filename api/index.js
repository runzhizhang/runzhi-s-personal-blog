import serverless from "serverless-http";
import { createApp } from "../server/app.js";

let handlerPromise;

async function getHandler() {
  if (!handlerPromise) {
    const app = await createApp({ serveStatic: false });
    handlerPromise = serverless(app);
  }
  return handlerPromise;
}

export default async function handler(req, res) {
  const h = await getHandler();
  return h(req, res);
}
