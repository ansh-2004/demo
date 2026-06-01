# Elim Female Fashion Showcase Demo

A client-ready Express + static frontend demo that showcases live female fashion products using ElimAPI.

## What this demo does

- Shows real products from ElimAPI.
- Keeps `ELIM_API_KEY` safely on the backend.
- Allows English search like `women dresses`, `women shoes`, `bags`, etc.
- Converts common English searches into better Chinese marketplace keywords before calling ElimAPI.
- Includes category buttons, platform selector, sorting, page-size selector, and Previous / Next pagination.
- Uses an image retry pipeline for Alibaba/Taobao images:
  1. Local/Vercel image proxy: `/api/image?url=...`
  2. Public image proxy fallback
  3. Original source image
  4. Unique generated fallback image per product

## Important image note

Taobao/Alibaba image CDN URLs like `img.alicdn.com` may timeout from some local networks. That does not mean product search failed. The product data can be correct while the image host is blocked/slow.

For best client demo, deploy this project to Vercel and test there. The deployed serverless `/api/image` function may access Alibaba images better than your local network. If the Alibaba image is still unreachable, the UI shows a unique fallback preview instead of broken images.

## Local setup

```bash
npm install
```

Create `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Add your key:

```env
ELIM_API_KEY=your_real_elim_api_key_here
PORT=3000
```

Run:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Useful test URLs

```txt
http://localhost:3000/api/health
http://localhost:3000/api/products?q=women dresses&page=1&size=24
http://localhost:3000/api/products?q=women shoes&page=1&size=24
```

## Deploy on Vercel

1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Add Environment Variable:

```txt
ELIM_API_KEY=your_real_elim_api_key_here
```

4. Deploy.
5. Open the deployed URL.

## Structure

```txt
elim-fashion-showcase-demo/
├── api/
│   ├── config.js
│   ├── health.js
│   ├── image.js
│   └── products.js
├── public/
│   ├── assets/
│   │   └── fallback-fashion.svg
│   ├── app.js
│   ├── index.html
│   └── style.css
├── src/
│   ├── elimClient.js
│   └── imageProxy.js
├── .env.example
├── package.json
├── README.md
├── server.js
└── vercel.json
```
# demo
