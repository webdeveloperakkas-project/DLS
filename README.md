# DLS — Life & Daily Assistance

DLS public website and CMS starter, configured for the GitHub Pages project URL.

## Live deployment
- Site: https://webdeveloperexpertbd-wq.github.io/DLS/
- CMS preview: https://webdeveloperexpertbd-wq.github.io/DLS/admin/

## Deployment
GitHub Actions builds the Next.js static export and deploys the `out/` directory to GitHub Pages whenever code is pushed to `main`.
In repository Settings → Pages → Build and deployment, set Source to **GitHub Actions**.

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS. The site is exported statically for GitHub Pages; it does not need a local Node.js server after deployment.

## Location
The browser requests approximate city/region/country from the public IP lookup service ipapi.co. A visitor can override the location manually. IP geolocation is not a precise street address.

## Important limitations
GitHub Pages hosts static files only. The CMS screens are currently a frontend scaffold and are not yet protected by admin authentication or connected to persistent Supabase CRUD. Do not enter sensitive information or treat this preview as a production admin system. Supabase client-side features can be added with strict Row Level Security; privileged secrets must never be shipped to the browser. Server-only workflows such as payment webhooks, privileged uploads, and protected APIs need a backend (for example Cloudflare Workers).
