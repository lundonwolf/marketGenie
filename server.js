import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Proxy for eBay Sandbox
app.use('/api/ebay/sandbox', createProxyMiddleware({
    target: 'https://api.sandbox.ebay.com',
    changeOrigin: true,
    pathRewrite: {
        '^/api/ebay/sandbox': '',
    },
}));

// 2. Proxy for eBay Production
app.use('/api/ebay/production', createProxyMiddleware({
    target: 'https://api.ebay.com',
    changeOrigin: true,
    pathRewrite: {
        '^/api/ebay/production': '',
    },
}));

// 3. Serve Static Files (The React App)
app.use(express.static(path.join(__dirname, 'dist')));

// 4. Fallback to index.html for SPA routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`eBay Sandbox Proxy: http://localhost:${PORT}/api/ebay/sandbox`);
    console.log(`eBay Production Proxy: http://localhost:${PORT}/api/ebay/production`);
});