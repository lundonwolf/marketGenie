import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '');

  // Debug logging to help user verify if key is loaded (prints in terminal on startup)
  if (!env.API_KEY) {
    console.warn("⚠️  WARNING: API_KEY is not defined in your .env file.");
  } else {
    console.log("✅ API_KEY loaded successfully.");
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        // Proxy requests to eBay Sandbox
        '/api/ebay/sandbox': {
          target: 'https://api.sandbox.ebay.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/ebay\/sandbox/, '')
        },
        // Proxy requests to eBay Production
        '/api/ebay/production': {
          target: 'https://api.ebay.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/ebay\/production/, '')
        }
      }
    },
    define: {
      // Explicitly define process.env.API_KEY. 
      // We fallback to '' to prevent 'undefined' replacement which crashes the SDK constructor immediately.
      'process.env.API_KEY': JSON.stringify(env.API_KEY || '')
    }
  }
})