require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { productsHandler, sendJson } = require('./src/elimClient');
const { imageProxyHandler } = require('./src/imageProxy');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  return res.json({
    success: true,
    message: 'Elim Fashion Showcase API is running',
    port: PORT,
    hasElimApiKey: Boolean(process.env.ELIM_API_KEY)
  });
});

app.get('/api/products', productsHandler);
app.get('/api/image', imageProxyHandler);

app.get('/api/config', (req, res) => {
  return res.json({
    success: true,
    demoName: 'Female Fashion Showcase',
    defaultSearch: 'women dresses',
    defaultPlatform: 'taobao',
    pageSize: 24,
    platforms: [
      { label: 'Taobao', value: 'taobao' },
      { label: '1688', value: '1688' },
      { label: 'Tmall', value: 'tmall' }
    ],
    categories: [
      { label: 'Dresses', q: 'women dresses' },
      { label: 'Tops', q: 'women tops' },
      { label: 'Shoes', q: 'women shoes' },
      { label: 'Bags', q: 'women bags' },
      { label: 'Outerwear', q: 'outerwear' },
      { label: 'Accessories', q: 'accessories' }
    ]
  });
});

app.use('/api', (req, res) => {
  return sendJson(res, 404, {
    success: false,
    source: 'LOCAL_SERVER',
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

app.listen(PORT, () => {
  console.log(`Demo running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
