import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Connect } from 'vite'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

/** 与 Vite 开发/预览服务器同进程、同端口挂载 Express API（/api） */
function blogApiPlugin() {
  async function attachApiMiddleware(middlewares: Connect.Server) {
    const { createApp } = await import('./server/app.js')
    const app = await createApp({ serveStatic: false })
    middlewares.use((req, res, next) => {
      if (req.url?.startsWith('/api')) {
        app(req, res, next)
      } else {
        next()
      }
    })
  }

  return {
    name: 'blog-api',
    /** 先于默认中间件注册，保证 /api 不被前端 dev server 吞掉 */
    enforce: 'pre',
    configureServer(server: { middlewares: Connect.Server }) {
      return attachApiMiddleware(server.middlewares)
    },
    configurePreviewServer(server: { middlewares: Connect.Server }) {
      return attachApiMiddleware(server.middlewares)
    },
  }
}

export default defineConfig({
  plugins: [
    blogApiPlugin(),
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
