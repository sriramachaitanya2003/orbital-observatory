# THE ORBITAL OBSERVATORY

An immersive 3D science & space observatory experience built with React 18, TypeScript, Vite, Tailwind CSS, Three.js / React Three Fiber, GSAP, and Lenis — featuring a seamless scroll-scrubbed infinite loop and mobile tap-to-inspect planet themes.

## Run Locally
```powershell
npm install
npm run dev
```

## Build
```powershell
npm run build
npm run preview
```

## Deploy to Cloudflare Pages

### Option 1 — Git integration (Recommended)
1. Push this folder to a GitHub/GitLab repository.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repo.
3. Use these build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `22` (auto-detected from `.node-version`)

### Option 2 — Direct CLI deploy
```powershell
npx wrangler login
npm run deploy
```

### Option 3 — Drag & drop
Upload the freshly built `dist/` folder in **Cloudflare Dashboard → Workers & Pages → Upload assets**.

Edge caching headers (`public/_headers`) and SPA fallback routing (`public/_redirects`) are included automatically in `dist/`.
